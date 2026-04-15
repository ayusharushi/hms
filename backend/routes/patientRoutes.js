const express = require('express');
const router = express.Router();
const { getPatients, createPatient, addPatientByAdmin, getPatientProfile, getPatientDetails, updatePatient, deletePatient } = require('../controllers/patientController');
const auth = require('../middleware/auth');

router.get('/', auth(), getPatients);
router.get('/profile', auth('patient'), getPatientProfile);
router.get('/:id', auth(), getPatientDetails);
router.post('/', auth('patient'), createPatient);
router.post('/add', auth('admin'), addPatientByAdmin);
router.put('/:id', auth('admin'), updatePatient);
router.delete('/:id', auth('admin'), deletePatient);

module.exports = router;
