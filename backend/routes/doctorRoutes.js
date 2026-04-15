const express = require('express');
const router = express.Router();
const { getDoctors, getDoctorProfile, updateDoctorProfile, addDoctor, updateDoctorByAdmin, getDoctorDashboardData, updateAvailability, deleteDoctor } = require('../controllers/doctorController');
const auth = require('../middleware/auth');

router.get('/', auth(), getDoctors);
router.get('/profile', auth('doctor'), getDoctorProfile);
router.put('/profile', auth('doctor'), updateDoctorProfile);
router.post('/add', auth('admin'), addDoctor);

router.put('/:id', auth('admin'), updateDoctorByAdmin);
router.delete('/:id', auth('admin'), deleteDoctor);

router.get('/dashboard/stats', auth('doctor'), getDoctorDashboardData);
router.put('/dashboard/availability', auth('doctor'), updateAvailability);




module.exports = router;
