const express = require('express');
const router = express.Router();
const { getApprovals, createApproval, approveStage } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getApprovals);
router.post('/', authorize('admin','procurement_officer','manager'), createApproval);
router.put('/:id/stage', authorize('admin','manager','procurement_officer'), approveStage);

module.exports = router;
