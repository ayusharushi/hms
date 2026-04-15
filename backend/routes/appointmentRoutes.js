const express = require('express');
const router = express.Router();
const { getAppointments, bookAppointment, updateAppointmentStatus, deleteAppointment } = require('../controllers/appointmentController');
const auth = require('../middleware/auth');

router.get('/', auth(), getAppointments);
router.post('/', auth(), bookAppointment);
router.put('/:id/status', auth(), updateAppointmentStatus);
router.delete('/:id', auth('admin'), deleteAppointment);


module.exports = router;
