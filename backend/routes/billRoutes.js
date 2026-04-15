const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
    createBill,
    getBills,
    getBillById,
    updateBill,
    recordPayment,
    deleteBill
} = require('../controllers/billController');

// All routes require authentication
router.post('/', auth('admin'), createBill);
router.get('/', auth(), getBills);
router.get('/:id', auth(), getBillById);
router.put('/:id', auth('admin'), updateBill);
router.put('/:id/payment', auth('admin'), recordPayment);
router.delete('/:id', auth('admin'), deleteBill);

module.exports = router;
