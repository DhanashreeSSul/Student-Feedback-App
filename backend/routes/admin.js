const express = require('express');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @GET /api/admin/stats - Dashboard stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalUsers, totalCourses, totalFeedback, pendingFeedback] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Course.countDocuments({ isActive: true }),
      Feedback.countDocuments(),
      Feedback.countDocuments({ status: 'pending' })
    ]);

    const studentCount = await User.countDocuments({ role: 'student', isActive: true });
    const teacherCount = await User.countDocuments({ role: 'teacher', isActive: true });

    // Recent feedback
    const recentFeedback = await Feedback.find()
      .populate('course', 'name code')
      .populate('student', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Avg rating across all feedback
    const ratingAgg = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$overallRating' } } }
    ]);

    res.json({
      stats: {
        totalUsers, studentCount, teacherCount,
        totalCourses, totalFeedback, pendingFeedback,
        avgRating: ratingAgg[0]?.avgRating?.toFixed(2) || 0
      },
      recentFeedback
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/admin/users - Get all users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ count: users.length, users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/admin/users/:id/toggle - Toggle user active status
router.put('/users/:id/toggle', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
