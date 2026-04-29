const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken'); 

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// --- MONGODB CONNECTION ---
console.log('Attempting to connect to MongoDB...');
mongoose.connect(process.env.MONGO_URL)
.then(() => console.log('✅ MongoDB Successfully Connected!'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- MODELS ---
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
    createdAt: { type: Date, default: Date.now }
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

const CourseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    instructor: { type: String, required: true },
    price: { type: Number, required: true },
    duration: { type: String, required: true }, // e.g., "8 Weeks"
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
});
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

const EnrollmentSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    status: { type: String, enum: ['Pending', 'Active', 'Completed', 'Dropped'], default: 'Pending' },
    enrolledAt: { type: Date, default: Date.now }
});
const Enrollment = mongoose.models.Enrollment || mongoose.model('Enrollment', EnrollmentSchema);

const MaterialSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['Video', 'Notes', 'Assignment'], required: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
});
const Material = mongoose.models.Material || mongoose.model('Material', MaterialSchema);

const SubmissionSchema = new mongoose.Schema({
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileUrl: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now }
});
const Submission = mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);

// --- MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });
    try {
        req.user = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
        next();
    } catch (err) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};

// --- AUTHENTICATION ROUTES ---
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { username, email, password, role, adminCode, instructorCode } = req.body;
        
        // Role Validation
        if (role === 'admin' && adminCode !== 'admin@123') {
            return res.status(400).json({ error: 'Invalid Admin Secret Code.' });
        }
        if (role === 'instructor' && instructorCode !== 'instructor@123') {
            return res.status(400).json({ error: 'Invalid Instructor Secret Code.' });
        }
        
        const finalRole = role === 'admin' ? 'admin' : (role === 'instructor' ? 'instructor' : 'student');
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new User({ username, email, password: hashedPassword, role: finalRole });
        await user.save();
        res.status(201).json({ message: 'Registration successful!' });
    } catch (error) {
        res.status(500).json({ error: 'Registration failed. Email or username might already exist.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: 'Invalid email or password.' });
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid email or password.' });
        
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            token, 
            user: { id: user._id, username: user.username, role: user.role, email: user.email, createdAt: user.createdAt } 
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// --- COURSE ROUTES ---
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find().sort({ createdAt: -1 });
        res.json(courses);
    } catch (err) { res.status(500).json({ error: 'Failed to fetch courses.' }); }
});

app.post('/api/courses', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'instructor') return res.status(403).json({ error: 'Access denied. Instructors and Admins only.' });
        const course = new Course({ ...req.body, createdBy: req.user.id });
        await course.save();
        res.status(201).json(course);
    } catch (err) { res.status(500).json({ error: 'Failed to create course.' }); }
});

app.delete('/api/courses/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'instructor') return res.status(403).json({ error: 'Access denied.' });
        
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ error: 'Course not found.' });

        if (req.user.role === 'instructor' && course.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied. You can only delete your own courses.' });
        }

        await Course.findByIdAndDelete(req.params.id);
        // Also delete associated enrollments
        await Enrollment.deleteMany({ courseId: req.params.id });
        res.json({ message: 'Course deleted successfully.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete course.' }); }
});

// --- ENROLLMENT ROUTES ---
app.get('/api/enrollments', authMiddleware, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'student') {
            query = { studentId: req.user.id };
        } else if (req.user.role === 'instructor') {
            const instructorCourses = await Course.find({ createdBy: req.user.id }).select('_id');
            const courseIds = instructorCourses.map(c => c._id);
            query = { courseId: { $in: courseIds } };
        }
        
        const enrollments = await Enrollment.find(query)
            .populate('studentId', 'username email')
            .populate('courseId', 'title instructor price duration createdBy')
            .sort({ enrolledAt: -1 });
        res.json(enrollments);
    } catch (err) { res.status(500).json({ error: 'Failed to fetch enrollments.' }); }
});

app.post('/api/enrollments', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'student') return res.status(403).json({ error: 'Only students can enroll.' });
        
        const { courseId } = req.body;
        // Check if already enrolled
        const existing = await Enrollment.findOne({ studentId: req.user.id, courseId });
        if (existing) return res.status(400).json({ error: 'You are already enrolled in this course.' });

        const enrollment = new Enrollment({ studentId: req.user.id, courseId });
        await enrollment.save();
        res.status(201).json(enrollment);
    } catch (err) { res.status(500).json({ error: 'Enrollment failed.' }); }
});

app.put('/api/enrollments/:id/status', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'instructor') return res.status(403).json({ error: 'Access denied.' });
        
        const enrollment = await Enrollment.findById(req.params.id).populate('courseId');
        if (!enrollment) return res.status(404).json({ error: 'Enrollment not found.' });
        
        if (req.user.role === 'instructor' && enrollment.courseId.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'You do not own this course.' });
        }
        
        enrollment.status = req.body.status;
        await enrollment.save();
        res.json(enrollment);
    } catch (err) { res.status(500).json({ error: 'Failed to update status.' }); }
});

// --- MATERIAL & SUBMISSION ROUTES ---
app.post('/api/materials', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'instructor' && req.user.role !== 'admin') return res.status(403).json({ error: 'Access denied.' });
        const material = new Material(req.body);
        await material.save();
        res.status(201).json(material);
    } catch (err) { res.status(500).json({ error: 'Failed to upload material.' }); }
});

app.get('/api/materials/:courseId', authMiddleware, async (req, res) => {
    try {
        const materials = await Material.find({ courseId: req.params.courseId }).sort({ uploadedAt: -1 });
        res.json(materials);
    } catch (err) { res.status(500).json({ error: 'Failed to fetch materials.' }); }
});

app.post('/api/submissions', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'student') return res.status(403).json({ error: 'Only students can submit assignments.' });
        const submission = new Submission({ ...req.body, studentId: req.user.id });
        await submission.save();
        res.status(201).json(submission);
    } catch (err) { res.status(500).json({ error: 'Failed to submit assignment.' }); }
});

app.get('/api/submissions/:assignmentId', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'instructor' && req.user.role !== 'admin') return res.status(403).json({ error: 'Access denied.' });
        const submissions = await Submission.find({ assignmentId: req.params.assignmentId }).populate('studentId', 'username email').sort({ submittedAt: -1 });
        res.json(submissions);
    } catch (err) { res.status(500).json({ error: 'Failed to fetch submissions.' }); }
});

// --- USER MANAGEMENT & STATS (ADMIN ONLY) ---
app.get('/api/users', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only.' });
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) { res.status(500).json({ error: 'Failed to fetch users.' }); }
});

app.delete('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only.' });
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted.' });
    } catch (err) { res.status(500).json({ error: 'Failed to delete user.' }); }
});

app.get("/", (req, res) => {
  res.send("Backend is running successfully 🚀");
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API is working properly ✅" });
});

app.get('/api/stats', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only.' });
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalCourses = await Course.countDocuments();
        const totalEnrollments = await Enrollment.countDocuments();
        res.json({ totalStudents, totalCourses, totalEnrollments });
    } catch (err) { res.status(500).json({ error: 'Failed to fetch stats.' }); }
});

// --- START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Course Management Server running on port ${PORT}`));