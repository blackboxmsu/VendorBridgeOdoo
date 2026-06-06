const express = require('express');
const router = express.Router();
const { getPOs, createPO, getPO, updatePO, downloadPO } = require('../controllers/mainController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getPOs);
router.post('/', authorize('admin','procurement_officer','manager'), createPO);
router.get('/:id', getPO);
router.put('/:id', authorize('admin','procurement_officer','manager'), updatePO);
router.get('/:id/download', downloadPO);

module.exports = router;
