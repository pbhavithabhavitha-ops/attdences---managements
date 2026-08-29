const express = require('express');
const router = express.Router();
const correctionController = require('../controllers/correctionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', authorize('student'), correctionController.submitCorrection);
router.get('/', authorize('admin', 'faculty'), correctionController.getPendingCorrections);
router.put('/:id/review', authorize('admin', 'faculty'), correctionController.reviewCorrection);

module.exports = router;
