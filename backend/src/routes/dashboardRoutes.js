const express = require('express');
const { getAdminDashboard, getFacultyDashboard, getStudentDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/faculty', authorize('faculty'), getFacultyDashboard);
router.get('/student', authorize('student'), getStudentDashboard);

module.exports = router;
