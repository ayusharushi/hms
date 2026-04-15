const { db, populate } = require('../db');
const bcrypt = require('bcryptjs');

const generatePatientId = async () => {
    try {
        const year = new Date().getFullYear();
        const yearPrefix = `PAT-${year}-`;
        const lastPatient = await db.patients.findOne({ patientId: { $regex: new RegExp(`^${yearPrefix}`) } }, { sort: { patientId: -1 } });
        
        let nextNumber = 1;
        if (lastPatient && lastPatient.patientId) {
            const parts = lastPatient.patientId.split('-');
            if (parts.length >= 3) {
                const lastNum = parseInt(parts[2]);
                if (!isNaN(lastNum)) nextNumber = lastNum + 1;
            }
        }
        return `${yearPrefix}${String(nextNumber).padStart(5, '0')}`;
    } catch (error) {
        return `PAT-${new Date().getFullYear()}-ERR-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    }
};

const getPatients = async (req, res) => {
    try {
        let patients = await db.patients.find({ hospitalId: req.user.hospitalId });
        patients = await populate(patients, 'user', db.users, 'name email');
        res.json(patients);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

const createPatient = async (req, res) => {
    try {
        let patient = await db.patients.findOne({ user: req.user.id });
        if (patient) {
            const updates = { ...req.body };
            delete updates._id;
            delete updates.user;
            await db.patients.update({ _id: patient._id }, { $set: updates });
            patient = await db.patients.findOne({ _id: patient._id });
        } else {
            const patientId = await generatePatientId();
            patient = await db.patients.insert({
                ...req.body,
                patientId,
                user: req.user.id,
                hospitalId: req.user.hospitalId,
                createdAt: new Date()
            });
        }
        res.status(201).json(patient);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

const addPatientByAdmin = async (req, res) => {
    try {
        const { name, email, password, age, gender, bloodGroup, phone, address, dateOfBirth } = req.body;

        let user = await db.users.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User with this email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = await db.users.insert({
            name,
            email,
            password: hashedPassword,
            role: 'patient',
            hospitalId: req.user.hospitalId,
            createdAt: new Date()
        });

        const patientId = await generatePatientId();
        const patient = await db.patients.insert({
            patientId,
            user: user._id,
            dateOfBirth,
            age,
            gender,
            bloodGroup,
            phone,
            address,
            medicalHistory: req.body.medicalHistory || [],
            hospitalId: req.user.hospitalId,
            createdAt: new Date()
        });

        res.status(201).json(patient);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

const getPatientProfile = async (req, res) => {
    try {
        let patient = await db.patients.findOne({ user: req.user.id });
        
        if (!patient && req.user.role === 'patient') {
            const user = await db.users.findOne({ _id: req.user.id });
            if (!user) return res.status(404).json({ msg: 'User not found' });

            const patientId = await generatePatientId();
            patient = await db.patients.insert({
                patientId,
                user: req.user.id,
                hospitalId: req.user.hospitalId || user.hospitalId,
                gender: 'Other',
                bloodGroup: 'Unknown',
                createdAt: new Date()
            });
        }

        if (!patient) {
            const user = await db.users.findOne({ _id: req.user.id });
            return res.json({ user: { name: user.name, email: user.email } });
        }

        patient = await populate(patient, 'user', db.users, 'name email');
        res.json(patient);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getPatientDetails = async (req, res) => {
    try {
        let patient = await db.patients.findOne({ _id: req.params.id });
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });
        
        patient = await populate(patient, 'user', db.users, 'name email');
        patient = await populate(patient, 'hospitalId', db.hospitals, 'name');

        const [appointments, prescriptions] = await Promise.all([
            db.appointments.find({ patient: patient.user?._id || patient.user, hospitalId: req.user.hospitalId }),
            db.prescriptions.find({ patient: patient.user?._id || patient.user, hospitalId: req.user.hospitalId })
        ]);

        const populatedAppointments = await populate(appointments, 'doctor', db.doctors);
        for(let app of populatedAppointments) {
            await populate(app.doctor, 'user', db.users, 'name');
        }

        const populatedPrescriptions = await populate(prescriptions, 'doctor', db.doctors);
        for(let pres of populatedPrescriptions) {
            await populate(pres.doctor, 'user', db.users, 'name');
        }

        res.json({
            patient,
            appointments: populatedAppointments.sort((a,b) => new Date(b.date) - new Date(a.date)),
            prescriptions: populatedPrescriptions.sort((a,b) => new Date(b.date) - new Date(a.date))
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updatePatient = async (req, res) => {
    try {
        const { name, age, gender, bloodGroup, phone, address, password, dateOfBirth } = req.body;
        let patient = await db.patients.findOne({ _id: req.params.id });
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });

        // Update User info
        const userUpdates = {};
        if (name) userUpdates.name = name;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            userUpdates.password = await bcrypt.hash(password, salt);
        }
        if (Object.keys(userUpdates).length > 0) {
            await db.users.update({ _id: patient.user }, { $set: userUpdates });
        }

        // Update Patient details
        const patientUpdates = { dateOfBirth, age, gender, bloodGroup, phone, address };
        if (req.body.medicalHistory) patientUpdates.medicalHistory = req.body.medicalHistory;
        
        await db.patients.update({ _id: req.params.id }, { $set: patientUpdates });
        patient = await db.patients.findOne({ _id: req.params.id });
        
        res.json(patient);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deletePatient = async (req, res) => {
    try {
        const patient = await db.patients.findOne({ _id: req.params.id });
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });

        // 1. Cancel all future appointments for this patient
        await db.appointments.update(
            { patient: req.params.id, status: 'Pending' },
            { $set: { status: 'Cancelled', reason: 'Patient record removed' } },
            { multi: true }
        );

        // 2. Remove the associated user account
        if (patient.user) {
            await db.users.remove({ _id: patient.user });
        }

        // 3. Remove the patient profile
        await db.patients.remove({ _id: req.params.id });

        res.json({ msg: 'Patient and associated user account deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getPatients, createPatient, addPatientByAdmin, getPatientProfile, getPatientDetails, updatePatient, deletePatient };
