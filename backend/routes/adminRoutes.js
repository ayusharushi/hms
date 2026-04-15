const express = require('express');
const router = express.Router();
const { getHospitalStats, getHospital, updateHospital } = require('../controllers/adminController');
const auth = require('../middleware/auth');

router.get('/stats', auth('admin'), getHospitalStats);
router.get('/', auth('admin'), getHospital);
router.put('/', auth('admin'), updateHospital);

module.exports = router;
