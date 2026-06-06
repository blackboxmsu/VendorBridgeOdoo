const express = require('express');
const router = express.Router();
const { getInvoices, createInvoice, getInvoice, updateInvoice, downloadInvoice, emailInvoice } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getInvoices);
router.post('/', authorize('admin','procurement_officer','manager'), createInvoice);
router.get('/:id', getInvoice);
router.put('/:id', authorize('admin','procurement_officer','manager'), updateInvoice);
router.get('/:id/download', downloadInvoice);
router.post('/:id/email', authorize('admin','procurement_officer','manager'), emailInvoice);

module.exports = router;
