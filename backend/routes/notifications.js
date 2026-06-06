const express = require('express');
const router = express.Router();
const { getNotifications, markNotifRead } = require('../controllers/mainController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getNotifications);
router.put('/read-all', markNotifRead);

module.exports = router;
