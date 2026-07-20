/**
 * Seed Script - Populates demo data for Student Feedback System
 * Run: node seed.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Course = require('./models/Course');
const Feedback = require('./models/Feedback');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_feedback';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Promise.all([User.deleteMany(), Course.deleteMany(), Feedback.deleteMany()]);
    console.log('🗑  Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User', email: 'admin@demo.com', password: 'demo123',
      role: 'admin', department: 'Administration'
    });

    const teacher1 = await User.create({
      name: 'Dr. Sarah Mitchell', email: 'teacher@demo.com', password: 'demo123',
      role: 'teacher', department: 'Computer Science'
    });

    const teacher2 = await User.create({
      name: 'Prof. James Carter', email: 'teacher2@demo.com', password: 'demo123',
      role: 'teacher', department: 'Mathematics'
    });

    const students = await User.insertMany([
      { name: 'Alice Johnson', email: 'student@demo.com', password: 'demo123', role: 'student', department: 'Computer Science', studentId: 'CS2024001' },
      { name: 'Bob Williams', email: 'bob@demo.com', password: 'demo123', role: 'student', department: 'Computer Science', studentId: 'CS2024002' },
      { name: 'Carol Davis', email: 'carol@demo.com', password: 'demo123', role: 'student', department: 'Mathematics', studentId: 'MA2024003' },
    ]);

    console.log('👤 Created users');

    // Create courses
    const courses = await Course.insertMany([
      { name: 'Data Structures & Algorithms', code: 'CS301', department: 'Computer Science', semester: 'Fall', year: 2024, credits: 4, teacher: teacher1._id, description: 'Fundamental data structures including arrays, linked lists, trees, graphs, and algorithm design.' },
      { name: 'Database Management Systems', code: 'CS302', department: 'Computer Science', semester: 'Fall', year: 2024, credits: 3, teacher: teacher1._id, description: 'Relational databases, SQL, normalization, transactions, and NoSQL systems.' },
      { name: 'Discrete Mathematics', code: 'MA201', department: 'Mathematics', semester: 'Fall', year: 2024, credits: 3, teacher: teacher2._id, description: 'Logic, set theory, graph theory, combinatorics, and proof techniques.' },
      { name: 'Linear Algebra', code: 'MA202', department: 'Mathematics', semester: 'Fall', year: 2024, credits: 3, teacher: teacher2._id, description: 'Vector spaces, matrices, eigenvalues, and linear transformations.' },
    ]);

    console.log('📚 Created courses');

    // Create feedback
    const feedbackData = [
      {
        student: students[0]._id, course: courses[0]._id,
        ratings: { teachingQuality: 5, courseContent: 4, courseDifficulty: 3, resourcesProvided: 5, overallSatisfaction: 5 },
        comment: 'Excellent teaching! Dr. Mitchell explains complex topics with remarkable clarity. Highly recommended.',
        isAnonymous: false, status: 'reviewed'
      },
      {
        student: students[0]._id, course: courses[1]._id,
        ratings: { teachingQuality: 4, courseContent: 5, courseDifficulty: 4, resourcesProvided: 4, overallSatisfaction: 4 },
        comment: 'Great course content. The MongoDB project was particularly enjoyable.',
        isAnonymous: true, status: 'reviewed'
      },
      {
        student: students[1]._id, course: courses[0]._id,
        ratings: { teachingQuality: 4, courseContent: 4, courseDifficulty: 4, resourcesProvided: 3, overallSatisfaction: 4 },
        comment: 'Good course overall. Would appreciate more practice problems and examples.',
        isAnonymous: false, status: 'pending'
      },
      {
        student: students[1]._id, course: courses[2]._id,
        ratings: { teachingQuality: 5, courseContent: 5, courseDifficulty: 5, resourcesProvided: 4, overallSatisfaction: 5 },
        comment: 'Professor Carter is exceptional. His proof techniques approach is truly enlightening.',
        isAnonymous: false, status: 'reviewed'
      },
      {
        student: students[2]._id, course: courses[2]._id,
        ratings: { teachingQuality: 3, courseContent: 4, courseDifficulty: 5, resourcesProvided: 3, overallSatisfaction: 3 },
        comment: 'Course is quite difficult. More worked examples would help significantly.',
        isAnonymous: true, status: 'pending'
      },
      {
        student: students[2]._id, course: courses[3]._id,
        ratings: { teachingQuality: 4, courseContent: 4, courseDifficulty: 3, resourcesProvided: 4, overallSatisfaction: 4 },
        comment: 'Well structured course. Linear algebra applications were very relevant.',
        isAnonymous: false, status: 'reviewed'
      },
    ];

    await Feedback.insertMany(feedbackData);

    // Update overallRating manually since insertMany skips pre-save
    const allFb = await Feedback.find();
    for (const fb of allFb) {
      const r = fb.ratings;
      fb.overallRating = parseFloat(((r.teachingQuality + r.courseContent + r.courseDifficulty + r.resourcesProvided + r.overallSatisfaction) / 5).toFixed(2));
      await fb.save();
    }

    console.log('📝 Created feedback');
    console.log('\n✅ Database seeded successfully!\n');
    console.log('Demo Accounts:');
    console.log('  Admin  → admin@demo.com   / demo123');
    console.log('  Teacher → teacher@demo.com / demo123');
    console.log('  Student → student@demo.com / demo123');
    console.log('');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
