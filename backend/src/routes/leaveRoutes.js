const express = require('express');
const { applyForLeave, updateLeaveStatus, getAllLeaves } = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(authorize('student'), applyForLeave)
  .get(authorize('admin', 'faculty'), getAllLeaves);

router.patch('/:id/status', authorize('admin', 'faculty'), updateLeaveStatus);

module.exports = router;
