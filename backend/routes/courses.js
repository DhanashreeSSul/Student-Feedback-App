const express = require('express');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @GET /api/courses - Get all active courses
router.get('/', protect, async (req, res) => {
  try {
    const { department, semester, year } = req.query;
    const filter = { isActive: true };
    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (year) filter.year = Number(year);

    const courses = await Course.find(filter).populate('teacher', 'name email department');
    res.json({ count: courses.length, courses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/courses/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email department');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/courses - Admin or teacher creates a course
router.post('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { name, code, description, department, semester, year, credits } = req.body;
    const course = await Course.create({
      name, code, description, department, semester, year, credits,
      teacher: req.user._id
    });
    const populated = await course.populate('teacher', 'name email');
    res.status(201).json({ message: 'Course created successfully', course: populated });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @PUT /api/courses/:id
router.put('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('teacher', 'name email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course updated', course });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @DELETE /api/courses/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
