const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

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

const seedCourses = [
    {
        title: 'Complete Web Development Bootcamp',
        description: 'Learn full-stack web development from scratch using React, Node.js, and MongoDB. Perfect for beginners.',
        instructor: 'Dr. Angela Yu',
        price: 0,
        duration: '12 Weeks'
    },
    {
        title: 'Advanced Machine Learning with Python',
        description: 'Dive deep into machine learning algorithms, deep learning, and neural networks using TensorFlow and PyTorch.',
        instructor: 'Andrew Ng',
        price: 0,
        duration: '10 Weeks'
    },
    {
        title: 'UI/UX Design Masterclass',
        description: 'Master the art of user interface and user experience design. Learn Figma, prototyping, and modern design principles.',
        instructor: 'Gary Simon',
        price: 0,
        duration: '6 Weeks'
    },
    {
        title: 'Mastering Cloud Architecture on AWS',
        description: 'A comprehensive guide to designing and deploying scalable, secure applications on Amazon Web Services.',
        instructor: 'Stephane Maarek',
        price: 0,
        duration: '8 Weeks'
    },
    {
        title: 'iOS App Development with Swift',
        description: 'Build beautiful and responsive iOS applications using Swift and SwiftUI. Publish your first app to the App Store.',
        instructor: 'Paul Hudson',
        price: 0,
        duration: '10 Weeks'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Connected to MongoDB');

        // Clear existing courses (optional, but good for a fresh start)
        await Course.deleteMany({});
        console.log('Cleared existing courses');

        // Insert seed data
        await Course.insertMany(seedCourses);
        console.log('Successfully seeded database with default courses');

        mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
