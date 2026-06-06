const express = require('express');
const router = express.Router();
const { getVendors, createVendor, getVendor, updateVendor, deleteVendor } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getVendors);
router.post('/', authorize('admin','procurement_officer','manager'), createVendor);
router.get('/:id', getVendor);
router.put('/:id', authorize('admin','procurement_officer','manager'), updateVendor);
router.delete('/:id', authorize('admin','manager'), deleteVendor);

module.exports = router;
