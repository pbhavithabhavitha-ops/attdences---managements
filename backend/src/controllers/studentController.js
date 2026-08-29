const asyncHandler = require('../utils/asyncHandler');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { getPaginationOptions, formatPaginatedResponse } = require('../utils/pagination');

// @desc    Get all students
// @route   GET /api/v1/students
// @access  Private
const getStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip, sortBy, sortOrder } = getPaginationOptions(req.query);
  const filter = {};

  if (req.query.departmentId) filter.departmentId = req.query.departmentId;
  if (req.query.courseId) filter.courseId = req.query.courseId;
  if (req.query.semester) filter.semester = req.query.semester;
  if (req.query.section) filter.section = req.query.section;

  // Search by roll number or studentId
  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    filter.$or = [
      { studentId: searchRegex },
      { rollNumber: searchRegex }
    ];
  }

  const totalCount = await Student.countDocuments(filter);
  const students = await Student.find(filter)
    .populate('userId', 'name email profileImage')
    .populate('departmentId', 'name')
    .populate('courseId', 'name')
    .populate('classId', 'name section')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    data: formatPaginatedResponse(students, totalCount, page, limit)
  });
});

// @desc    Get single student
// @route   GET /api/v1/students/:id
// @access  Private
const getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('userId', 'name email profileImage')
    .populate('departmentId')
    .populate('courseId')
    .populate('classId');

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  // If user is a student, ensure they can only access their own record
  if (req.user.role === 'student' && student.userId._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only view your own student record');
  }

  res.status(200).json({ success: true, data: student });
});

// @desc    Create student
// @route   POST /api/v1/students
// @access  Private (Admin only)
const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json({ success: true, data: student });
});

// @desc    Update student
// @route   PATCH /api/v1/students/:id
// @access  Private (Admin only)
const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.status(200).json({ success: true, data: student });
});

// @desc    Delete student
// @route   DELETE /api/v1/students/:id
// @access  Private (Admin only)
const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  
  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.status(200).json({ success: true, data: {} });
});

module.exports = { getStudents, getStudent, createStudent, updateStudent, deleteStudent };
