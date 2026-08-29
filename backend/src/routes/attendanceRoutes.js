const express = require('express');
const { 
  markAttendance, 
  updateAttendance, 
  getAttendanceById, 
  getStudentAttendance, 
  getClassAttendance,
  deleteAttendance,
  restoreAttendance,
  archiveAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { markAttendanceSchema, updateAttendanceSchema } = require('../validators/attendanceValidator');

const router = express.Router();

router.use(protect);

router.patch('/archive', authorize('admin'), archiveAttendance);

router
  .route('/')
  .post(authorize('admin', 'faculty'), validate(markAttendanceSchema), markAttendance);

router
  .route('/:id')
  .get(getAttendanceById)
  .patch(authorize('admin', 'faculty'), validate(updateAttendanceSchema), updateAttendance)
  .delete(authorize('admin', 'faculty'), deleteAttendance);

router.patch('/:id/restore', authorize('admin'), restoreAttendance);

router.get('/student/:studentId', getStudentAttendance);
router.get('/class/:classId', getClassAttendance);

module.exports = router;
