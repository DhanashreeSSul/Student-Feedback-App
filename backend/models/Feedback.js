const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  // Rating categories (1-5)
  ratings: {
    teachingQuality: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    courseContent: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    courseDifficulty: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    resourcesProvided: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    overallSatisfaction: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    }
  },
  overallRating: {
    type: Number,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'flagged'],
    default: 'pending'
  },
  adminNotes: {
    type: String,
    trim: true
  }
}, { timestamps: true });

// Prevent duplicate feedback from same student for same course
feedbackSchema.index({ student: 1, course: 1 }, { unique: true });

// Auto-calculate overall rating before saving
feedbackSchema.pre('save', function(next) {
  const r = this.ratings;
  this.overallRating = parseFloat(
    ((r.teachingQuality + r.courseContent + r.courseDifficulty + r.resourcesProvided + r.overallSatisfaction) / 5).toFixed(2)
  );
  next();
});

module.exports = mongoose.model('Feedback', feedbackSchema);
