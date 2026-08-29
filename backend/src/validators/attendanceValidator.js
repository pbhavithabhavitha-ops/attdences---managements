const Joi = require('joi');

const markAttendanceSchema = Joi.object({
  body: Joi.object({
    classId: Joi.string().required(),
    subjectId: Joi.string().required(),
    date: Joi.date().iso().required(),
    period: Joi.number().required().min(1),
    academicYear: Joi.string().required(),
    attendanceRecords: Joi.array().items(
      Joi.object({
        studentId: Joi.string().required(),
        status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
        remarks: Joi.string().optional().allow('')
      })
    ).min(1).required()
  })
});

const updateAttendanceSchema = Joi.object({
  body: Joi.object({
    attendanceRecords: Joi.array().items(
      Joi.object({
        studentId: Joi.string().required(),
        status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
        remarks: Joi.string().optional().allow('')
      })
    ).min(1).required()
  })
});

module.exports = {
  markAttendanceSchema,
  updateAttendanceSchema
};
