const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', authorize('admin','manager','procurement_officer'), getActivityLogs);

module.exports = router;
