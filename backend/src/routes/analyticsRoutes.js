const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/risk-report', authorize('admin', 'faculty'), analyticsController.getRiskReport);
router.get('/timeline/:studentId', analyticsController.getStudentTimeline);
router.get('/smart-insights', authorize('admin', 'faculty'), analyticsController.getSmartInsights);

module.exports = router;
