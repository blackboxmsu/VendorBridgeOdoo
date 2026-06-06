const express = require('express');
const router = express.Router();
const { getDashboard } = require('../controllers/mainController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getDashboard);

module.exports = router;
