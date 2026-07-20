const express = require('express');
const Feedback = require('../models/Feedback');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @GET /api/feedback - Get feedbacks (filtered by role)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (req.user.role === 'teacher') {
      const teacherCourses = await Course.find({ teacher: req.user._id }).select('_id');
      query.course = { $in: teacherCourses.map(c => c._id) };
    }
    // Admin sees all

    const feedbacks = await Feedback.find(query)
      .populate('course', 'name code semester year')
      .populate('student', 'name email studentId')
      .sort({ createdAt: -1 });

    // Hide student info for anonymous feedbacks if viewer is not admin
    const result = feedbacks.map(fb => {
      const f = fb.toObject();
      if (f.isAnonymous && req.user.role !== 'admin') {
        f.student = { name: 'Anonymous', email: '', studentId: '' };
      }
      return f;
    });

    res.json({ count: result.length, feedbacks: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/feedback/course/:courseId - Feedback for a specific course
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ course: req.params.courseId })
      .populate('student', 'name email studentId')
      .sort({ createdAt: -1 });

    const result = feedbacks.map(fb => {
      const f = fb.toObject();
      if (f.isAnonymous && req.user.role !== 'admin') {
        f.student = { name: 'Anonymous', email: '', studentId: '' };
      }
      return f;
    });

    // Calculate averages
    const avgRatings = {
      teachingQuality: 0,
      courseContent: 0,
      courseDifficulty: 0,
      resourcesProvided: 0,
      overallSatisfaction: 0
    };

    if (feedbacks.length > 0) {
      feedbacks.forEach(fb => {
        Object.keys(avgRatings).forEach(key => {
          avgRatings[key] += fb.ratings[key];
        });
      });
      Object.keys(avgRatings).forEach(key => {
        avgRatings[key] = parseFloat((avgRatings[key] / feedbacks.length).toFixed(2));
      });
    }

    res.json({ count: result.length, feedbacks: result, averages: avgRatings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/feedback - Submit feedback (student only)
router.post('/', protect, authorize('student'), async (req, res) => {
  try {
    const { course, ratings, comment, isAnonymous } = req.body;

    const existing = await Feedback.findOne({ student: req.user._id, course });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted feedback for this course.' });
    }

    const feedback = await Feedback.create({
      student: req.user._id,
      course,
      ratings,
      comment,
      isAnonymous: isAnonymous || false
    });

    const populated = await feedback.populate([
      { path: 'course', select: 'name code' },
      { path: 'student', select: 'name email' }
    ]);

    res.status(201).json({ message: 'Feedback submitted successfully!', feedback: populated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted feedback for this course.' });
    }
    res.status(400).json({ message: error.message });
  }
});

// @PUT /api/feedback/:id - Update feedback status (admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true }
    ).populate('course', 'name code').populate('student', 'name email');

    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ message: 'Feedback updated', feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/feedback/:id - Delete feedback (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
