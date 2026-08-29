const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Department = require('../models/Department');
const Class = require('../models/Class');
const mongoose = require('mongoose');

const getAdminDashboard = async () => {
  const totalStudents = await Student.countDocuments();
  const totalFaculty = await Faculty.countDocuments();
  const totalDepartments = await Department.countDocuments();
  const totalClasses = await Class.countDocuments();

  // Today's attendance percentage
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const todayAttendance = await Attendance.aggregate([
    { $match: { date: today } },
    { $unwind: '$attendanceRecords' },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        present: {
          $sum: {
            $cond: [{ $in: ['$attendanceRecords.status', ['present', 'late']] }, 1, 0]
          }
        },
        absent: {
          $sum: {
            $cond: [{ $eq: ['$attendanceRecords.status', 'absent'] }, 1, 0]
          }
        }
      }
    }
  ]);

  const stats = todayAttendance[0] || { total: 0, present: 0, absent: 0 };
  const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  return {
    overview: {
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalClasses
    },
    today: {
      percentage,
      absentCount: stats.absent
    }
  };
};

const getFacultyDashboard = async (facultyId) => {
  const faculty = await Faculty.findOne({ userId: facultyId })
    .populate('assignedClasses', 'name')
    .populate('assignedSubjects', 'name');

  return {
    overview: {
      assignedClasses: faculty ? faculty.assignedClasses : [],
      assignedSubjects: faculty ? faculty.assignedSubjects : []
    }
  };
};

const getStudentDashboard = async (studentId) => {
  const { calculateAttendancePercentage } = require('./attendanceService');
  const student = await Student.findOne({ userId: studentId }).select('_id');
  
  if (!student) return {};

  const stats = await calculateAttendancePercentage(student._id);
  return stats;
};

module.exports = {
  getAdminDashboard,
  getFacultyDashboard,
  getStudentDashboard
};
