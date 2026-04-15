const express = require('express');
const router = express.Router();
const { createPrescription, getPrescriptionByAppointment, getDoctorPrescriptions, getPatientPrescriptions, deletePrescription } = require('../controllers/prescriptionController');
const auth = require('../middleware/auth');

router.post('/', auth('doctor'), createPrescription);
router.get('/doctor', auth('doctor'), getDoctorPrescriptions);
router.get('/patient', auth('patient'), getPatientPrescriptions);
router.get('/appointment/:appointmentId', auth(), getPrescriptionByAppointment);
router.delete('/:id', auth(), deletePrescription);


module.exports = router;
