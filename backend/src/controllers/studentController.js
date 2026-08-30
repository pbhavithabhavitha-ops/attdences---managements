const asyncHandler = require('../utils/asyncHandler');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { getPaginationOptions, formatPaginatedResponse } = require('../utils/pagination');
const { getDB } = require('../config/db');

// @desc    Get all students
// @route   GET /api/v1/students
// @access  Private
const getStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip, sortBy, sortOrder } = getPaginationOptions(req.query);
  const db = getDB();

  let sql = `
    SELECT s.*, 
           u.name as userName, u.email as userEmail, u.profileImage,
           d.name as departmentName,
           c.name as courseName,
           cl.name as className, cl.section as classSection
    FROM students s
    LEFT JOIN users u ON s.userId = u.id
    LEFT JOIN departments d ON s.departmentId = d.id
    LEFT JOIN courses c ON s.courseId = c.id
    LEFT JOIN classes cl ON s.classId = cl.id
    WHERE 1=1
  `;
  const params = [];

  if (req.query.departmentId) {
    sql += ' AND s.departmentId = ?';
    params.push(req.query.departmentId);
  }
  if (req.query.courseId) {
    sql += ' AND s.courseId = ?';
    params.push(req.query.courseId);
  }
  if (req.query.semester) {
    sql += ' AND s.semester = ?';
    params.push(req.query.semester);
  }
  if (req.query.section) {
    sql += ' AND s.section = ?';
    params.push(req.query.section);
  }

  if (req.query.search) {
    sql += ' AND (s.studentId LIKE ? OR s.rollNumber LIKE ?)';
    params.push(`%${req.query.search}%`, `%${req.query.search}%`);
  }

  // Count query
  const countSql = `SELECT COUNT(*) as count FROM (${sql})`;
  const totalCount = db.prepare(countSql).get(...params).count;

  // Ordering and Pagination
  const validSortColumns = ['id', 'studentId', 'rollNumber', 'semester', 'createdAt'];
  const orderColumn = validSortColumns.includes(sortBy) ? `s.${sortBy}` : 's.createdAt';
  const dir = sortOrder === -1 ? 'DESC' : 'ASC';
  
  sql += ` ORDER BY ${orderColumn} ${dir} LIMIT ? OFFSET ?`;
  params.push(limit, skip);

  const rows = db.prepare(sql).all(...params);

  const students = rows.map(row => ({
    ...row,
    _id: row.id,
    userId: {
      _id: row.userId,
      name: row.userName,
      email: row.userEmail,
      profileImage: row.profileImage
    },
    departmentId: {
      _id: row.departmentId,
      name: row.departmentName
    },
    courseId: {
      _id: row.courseId,
      name: row.courseName
    },
    classId: {
      _id: row.classId,
      name: row.className,
      section: row.classSection
    }
  }));

  res.status(200).json({
    success: true,
    data: formatPaginatedResponse(students, totalCount, page, limit)
  });
});

// @desc    Get single student
// @route   GET /api/v1/students/:id
// @access  Private
const getStudent = asyncHandler(async (req, res) => {
  const db = getDB();
  const row = db.prepare(`
    SELECT s.*, 
           u.name as userName, u.email as userEmail, u.profileImage,
           d.name as departmentName,
           c.name as courseName,
           cl.name as className, cl.section as classSection
    FROM students s
    LEFT JOIN users u ON s.userId = u.id
    LEFT JOIN departments d ON s.departmentId = d.id
    LEFT JOIN courses c ON s.courseId = c.id
    LEFT JOIN classes cl ON s.classId = cl.id
    WHERE s.id = ?
  `).get(req.params.id);

  if (!row) {
    throw new ApiError(404, 'Student not found');
  }

  const student = {
    ...row,
    _id: row.id,
    userId: {
      _id: row.userId,
      name: row.userName,
      email: row.userEmail,
      profileImage: row.profileImage
    },
    departmentId: {
      _id: row.departmentId,
      name: row.departmentName
    },
    courseId: {
      _id: row.courseId,
      name: row.courseName
    },
    classId: {
      _id: row.classId,
      name: row.className,
      section: row.classSection
    }
  };

  // If user is a student, ensure they can only access their own record
  // note: req.user._id might be req.user.id depending on authMiddleware changes
  const requestingUserId = req.user._id || req.user.id;
  if (req.user.role === 'student' && student.userId._id !== requestingUserId) {
    throw new ApiError(403, 'You can only view your own student record');
  }

  res.status(200).json({ success: true, data: student });
});

// @desc    Create student
// @route   POST /api/v1/students
// @access  Private (Admin only)
const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json({ success: true, data: { ...student, _id: student.id } });
});

// @desc    Update student
// @route   PATCH /api/v1/students/:id
// @access  Private (Admin only)
const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body);

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.status(200).json({ success: true, data: { ...student, _id: student.id } });
});

// @desc    Delete student
// @route   DELETE /api/v1/students/:id
// @access  Private (Admin only)
const deleteStudent = asyncHandler(async (req, res) => {
  const deleted = await Student.findByIdAndDelete(req.params.id);
  
  if (!deleted) {
    throw new ApiError(404, 'Student not found');
  }

  res.status(200).json({ success: true, data: {} });
});

module.exports = { getStudents, getStudent, createStudent, updateStudent, deleteStudent };
