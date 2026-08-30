const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Department = require('../models/Department');
const Class = require('../models/Class');
const { getDB } = require('../config/db');

const getAdminDashboard = async () => {
  const totalStudents = Student.countDocuments();
  const totalFaculty = Faculty.countDocuments();
  const totalDepartments = Department.countDocuments();
  const totalClasses = Class.countDocuments();

  // Today's attendance percentage
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const db = getDB();
  const stmt = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN r.status IN ('present', 'late') THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN r.status = 'absent' THEN 1 ELSE 0 END) as absent
    FROM attendance_records r
    JOIN attendance_sessions s ON r.sessionId = s.id
    WHERE s.date = ? AND s.isDeleted = 0 AND s.isArchived = 0
  `);
  
  const stats = stmt.get(today.toISOString()) || { total: 0, present: 0, absent: 0 };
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
  const faculty = Faculty.findOne({ userId: facultyId });
  let assignedClasses = [];
  let assignedSubjects = [];

  if (faculty) {
    const db = getDB();
    
    const classStmt = db.prepare(`
      SELECT c.id, c.name 
      FROM classes c
      JOIN faculty_classes fc ON c.id = fc.classId
      WHERE fc.facultyId = ?
    `);
    assignedClasses = classStmt.all(faculty.id);

    const subjectStmt = db.prepare(`
      SELECT s.id, s.name 
      FROM subjects s
      JOIN faculty_subjects fs ON s.id = fs.subjectId
      WHERE fs.facultyId = ?
    `);
    // assignedSubjects = subjectStmt.all(faculty.id);
    // Note: The original schema had assignedSubjects in Faculty model, but our SQLite schema has subject_faculty mapping table.
    // However, I used 'faculty_subjects' during Faculty DAO insert. Wait, I created 'faculty_subjects' in Faculty.js DAO, but in db.js it is called 'subject_faculty'. Let's use subject_faculty!
    const subjectStmtCorrected = db.prepare(`
      SELECT s.id, s.name 
      FROM subjects s
      JOIN subject_faculty sf ON s.id = sf.subjectId
      WHERE sf.facultyId = ?
    `);
    assignedSubjects = subjectStmtCorrected.all(faculty.id);
  }

  return {
    overview: {
      assignedClasses,
      assignedSubjects
    }
  };
};

const getStudentDashboard = async (studentId) => {
  const { calculateAttendancePercentage } = require('./attendanceService');
  const student = Student.findOne({ userId: studentId });
  
  if (!student) return {};

  const stats = await calculateAttendancePercentage(student.id);
  return stats;
};

module.exports = {
  getAdminDashboard,
  getFacultyDashboard,
  getStudentDashboard
};
