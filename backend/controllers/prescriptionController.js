const { db, populate } = require('../db');

const createPrescription = async (req, res) => {
    try {
        const { appointmentId, medicines, diagnosis, notes } = req.body;
        let appointment = await db.appointments.findOne({ _id: appointmentId });

        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        const prescription = await db.prescriptions.insert({
            patient: appointment.patient,
            doctor: appointment.doctor,
            appointment: appointmentId,
            hospitalId: req.user.hospitalId,
            medicines,
            diagnosis,
            notes,
            date: new Date(),
            createdAt: new Date()
        });

        // Update appointment status to Completed
        await db.appointments.update({ _id: appointmentId }, { $set: { status: 'Completed' } });

        res.status(201).json(prescription);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getPrescriptionByAppointment = async (req, res) => {
    try {
        let prescription = await db.prescriptions.findOne({ appointment: req.params.appointmentId });
        if (!prescription) return res.status(404).json({ msg: 'Prescription not found' });

        prescription = await populate(prescription, 'patient', db.users, 'name');
        prescription = await populate(prescription, 'doctor', db.doctors, 'specialization qualifications signature user');
        if (prescription.doctor) await populate(prescription.doctor, 'user', db.users, 'name');
        prescription = await populate(prescription, 'hospitalId', db.hospitals, 'name address contact');

        // Fetch patient profile for age/gender/DOB
        const patientProfile = await db.patients.findOne({ user: prescription.patient?._id || prescription.patient });
        prescription.patientProfile = patientProfile;

        res.json(prescription);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getDoctorPrescriptions = async (req, res) => {
    try {
        const doctor = await db.doctors.findOne({ user: req.user.id });
        if (!doctor) return res.json([]);
        
        let prescriptions = await db.prescriptions.find({ doctor: doctor._id });
        prescriptions = await populate(prescriptions, 'patient', db.users, 'name');
        res.json(prescriptions.sort((a,b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getPatientPrescriptions = async (req, res) => {
    try {
        let prescriptions = await db.prescriptions.find({ patient: req.user.id });
        
        const populatedPres = await populate(prescriptions, 'doctor', db.doctors);
        for(let p of populatedPres) {
            if (p.doctor) await populate(p.doctor, 'user', db.users, 'name');
        }
        res.json(populatedPres.sort((a,b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deletePrescription = async (req, res) => {
    try {
        await db.prescriptions.remove({ _id: req.params.id });
        res.json({ msg: 'Prescription deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { createPrescription, getPrescriptionByAppointment, getDoctorPrescriptions, getPatientPrescriptions, deletePrescription };
