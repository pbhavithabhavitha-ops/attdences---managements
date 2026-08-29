const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true
    },
    subjectCode: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    semester: {
      type: Number,
      required: true
    },
    facultyId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty' // Supports multiple faculties
    }],
    credits: {
      type: Number,
      required: true
    },
    academicYear: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

subjectSchema.index({ departmentId: 1 });
subjectSchema.index({ courseId: 1, semester: 1 });

module.exports = mongoose.model('Subject', subjectSchema);
