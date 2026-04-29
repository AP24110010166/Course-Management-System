const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

// Schemas
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin', 'instructor'], default: 'student' },
    createdAt: { type: Date, default: Date.now }
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

const CourseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    instructor: { type: String, required: true },
    price: { type: Number, required: true },
    duration: { type: String, required: true },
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

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Connected to MongoDB');

        // Clear existing data (Keep Admin users)
        await User.deleteMany({ role: { $ne: 'admin' } });
        await Course.deleteMany({});
        await Enrollment.deleteMany({});
        await Material.deleteMany({});
        await Submission.deleteMany({});
        console.log('Cleared existing non-admin data...');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        // 1. Create 4 Instructors
        console.log('Creating Instructors...');
        const instructors = await User.insertMany([
            { username: 'Dr. Alan Turing', email: 'alan@example.com', password: hashedPassword, role: 'instructor' },
            { username: 'Ada Lovelace', email: 'ada@example.com', password: hashedPassword, role: 'instructor' },
            { username: 'Grace Hopper', email: 'grace@example.com', password: hashedPassword, role: 'instructor' },
            { username: 'Linus Torvalds', email: 'linus@example.com', password: hashedPassword, role: 'instructor' }
        ]);

        // 2. Create 5 Students
        console.log('Creating Students...');
        const students = await User.insertMany([
            { username: 'Alice Smith', email: 'alice@example.com', password: hashedPassword, role: 'student' },
            { username: 'Bob Jones', email: 'bob@example.com', password: hashedPassword, role: 'student' },
            { username: 'Charlie Brown', email: 'charlie@example.com', password: hashedPassword, role: 'student' },
            { username: 'Diana Prince', email: 'diana@example.com', password: hashedPassword, role: 'student' },
            { username: 'Evan Wright', email: 'evan@example.com', password: hashedPassword, role: 'student' }
        ]);

        // 3. Create 6 Courses
        console.log('Creating Courses...');
        const courseData = [
            { title: 'Intro to Computer Science', description: 'Basic programming concepts using Python.', price: 0, duration: '6 Weeks', instructorObj: instructors[0] },
            { title: 'Advanced Algorithms', description: 'Deep dive into data structures and algorithm analysis.', price: 0, duration: '8 Weeks', instructorObj: instructors[0] },
            { title: 'Web Development Basics', description: 'Learn HTML, CSS, and vanilla JS.', price: 0, duration: '4 Weeks', instructorObj: instructors[1] },
            { title: 'React Masterclass', description: 'Build scalable SPAs with React and Redux.', price: 0, duration: '10 Weeks', instructorObj: instructors[1] },
            { title: 'System Design', description: 'How to design large scale distributed systems.', price: 0, duration: '12 Weeks', instructorObj: instructors[2] },
            { title: 'Linux Kernel Hacking', description: 'Understand and modify the Linux kernel.', price: 0, duration: '16 Weeks', instructorObj: instructors[3] }
        ];

        const courses = [];
        for (const cd of courseData) {
            const course = await Course.create({
                title: cd.title,
                description: cd.description,
                instructor: cd.instructorObj.username,
                price: cd.price,
                duration: cd.duration,
                createdBy: cd.instructorObj._id
            });
            courses.push(course);
        }

        // 4. Enroll Students
        console.log('Enrolling Students...');
        const enrollments = [];
        for (const student of students) {
            // Enroll each student in 2-3 random courses
            const numCourses = Math.floor(Math.random() * 2) + 2; 
            const shuffledCourses = courses.sort(() => 0.5 - Math.random());
            const selectedCourses = shuffledCourses.slice(0, numCourses);

            for (const course of selectedCourses) {
                const enrollment = await Enrollment.create({
                    studentId: student._id,
                    courseId: course._id,
                    status: 'Active' // make them active so they can see materials
                });
                enrollments.push(enrollment);
            }
        }

        // 5. Add Materials to Courses
        console.log('Adding Materials...');
        const materials = [];
        for (const course of courses) {
            // Add a video
            const video = await Material.create({
                courseId: course._id,
                title: 'Week 1 Lecture Video',
                type: 'Video',
                fileUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
            });
            // Add notes
            const notes = await Material.create({
                courseId: course._id,
                title: 'Week 1 Slides',
                type: 'Notes',
                fileUrl: 'https://docs.google.com/presentation/d/12345/edit'
            });
            // Add assignment
            const assignment = await Material.create({
                courseId: course._id,
                title: 'Homework 1',
                type: 'Assignment',
                fileUrl: 'https://docs.google.com/document/d/12345/edit'
            });
            materials.push(video, notes, assignment);
        }

        // 6. Add Submissions
        console.log('Adding Submissions...');
        for (const enrollment of enrollments) {
            // Find assignment for this course
            const assignment = materials.find(m => m.courseId.toString() === enrollment.courseId.toString() && m.type === 'Assignment');
            
            if (assignment && Math.random() > 0.3) { // 70% chance they submitted it
                await Submission.create({
                    assignmentId: assignment._id,
                    studentId: enrollment.studentId,
                    fileUrl: 'https://github.com/student/homework1'
                });
            }
        }

        console.log('✅ Database successfully seeded with massive test data!');
        console.log('\n--- TEST ACCOUNTS ---');
        console.log('Instructors: alan@example.com, ada@example.com, grace@example.com, linus@example.com');
        console.log('Students: alice@example.com, bob@example.com, charlie@example.com, diana@example.com, evan@example.com');
        console.log('Password for all test accounts: password123\n');

        mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
