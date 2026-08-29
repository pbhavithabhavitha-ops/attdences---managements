const mongoose = require('mongoose');

const attendanceCorrectionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    attendanceSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Attendance',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING'
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewNotes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

attendanceCorrectionSchema.index({ studentId: 1, status: 1 });
attendanceCorrectionSchema.index({ attendanceSessionId: 1 });

module.exports = mongoose.model('AttendanceCorrection', attendanceCorrectionSchema);
