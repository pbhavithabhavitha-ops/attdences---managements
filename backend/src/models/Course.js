const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true
    },
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    duration: {
      type: Number, // duration in years or semesters
      required: true
    },
    description: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

courseSchema.index({ departmentId: 1 });

module.exports = mongoose.model('Course', courseSchema);
