const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    facultyId: {
      type: String,
      required: [true, 'Faculty ID is required'],
      unique: true,
      trim: true
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    designation: {
      type: String,
      required: true,
      trim: true
    },
    assignedSubjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject'
    }],
    assignedClasses: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class'
    }]
  },
  {
    timestamps: true
  }
);

facultySchema.index({ facultyId: 1 });
facultySchema.index({ employeeId: 1 });
facultySchema.index({ departmentId: 1 });

module.exports = mongoose.model('Faculty', facultySchema);
