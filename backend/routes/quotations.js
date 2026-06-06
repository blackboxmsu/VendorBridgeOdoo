const express = require('express');
const router = express.Router();
const { getQuotations, createQuotation, updateQuotation } = require('../controllers/mainController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getQuotations);
router.post('/', createQuotation);
router.put('/:id', updateQuotation);

module.exports = router;
