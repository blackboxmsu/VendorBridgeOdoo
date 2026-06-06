const express = require('express');
const router = express.Router();
const { getReports } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', authorize('admin','manager','procurement_officer'), getReports);

module.exports = router;
