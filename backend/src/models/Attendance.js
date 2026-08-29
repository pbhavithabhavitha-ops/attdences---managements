const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused', 'on_leave'],
    required: true
  },
  markedAt: {
    type: Date,
    default: Date.now
  },
  remarks: {
    type: String
  }
}, { _id: false });

const attendanceSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    period: {
      type: Number,
      required: true
    },
    academicYear: {
      type: String,
      required: true
    },
    attendanceRecords: [attendanceRecordSchema],
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'VERIFIED'],
      default: 'SUBMITTED'
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    archivedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate attendance sessions for the same class, subject, date, and period
attendanceSchema.index(
  { classId: 1, subjectId: 1, date: 1, period: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false, isArchived: false } }
);
attendanceSchema.index({ facultyId: 1, date: 1 });
attendanceSchema.index({ academicYear: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
