const express = require('express');
const router = express.Router();
const { getRFQs, createRFQ, getRFQ, updateRFQ, deleteRFQ } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getRFQs);
router.post('/', authorize('admin','procurement_officer','manager'), createRFQ);
router.get('/:id', getRFQ);
router.put('/:id', authorize('admin','procurement_officer','manager'), updateRFQ);
router.delete('/:id', authorize('admin','procurement_officer','manager'), deleteRFQ);

module.exports = router;
