const { db, populate } = require('../db');
const bcrypt = require('bcryptjs');
const { validateEmail, validateRequired } = require('../utils/validation');

const getDoctors = async (req, res) => {
    try {
        let doctors = await db.doctors.find({ hospitalId: req.user.hospitalId });
        doctors = await populate(doctors, 'user', db.users, 'name email');
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getDoctorProfile = async (req, res) => {
    try {
        let doctor = await db.doctors.findOne({ user: req.user.id, hospitalId: req.user.hospitalId });
        if (!doctor) return res.status(404).json({ msg: 'Doctor profile not found' });
        doctor = await populate(doctor, 'user', db.users, 'name email');
        res.json(doctor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDoctorProfile = async (req, res) => {
    try {
        let doctor = await db.doctors.findOne({ user: req.user.id });
        if (!doctor) {
            doctor = await db.doctors.insert({ ...req.body, user: req.user.id, hospitalId: req.user.hospitalId, createdAt: new Date() });
        } else {
            const updates = { ...req.body };
            delete updates._id;
            delete updates.user;
            await db.doctors.update({ user: req.user.id }, { $set: updates });
            doctor = await db.doctors.findOne({ user: req.user.id });
        }

        // Also update User name if provided
        if (req.body.name) {
            await db.users.update({ _id: req.user.id }, { $set: { name: req.body.name } });
        }

        res.json(doctor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const addDoctor = async (req, res) => {
    try {
        const { name, email, password, specialization, experience, qualifications, fee } = req.body;

        // Validation
        const requiredFields = ['name', 'email', 'password', 'specialization'];
        const missingFields = validateRequired(requiredFields, req.body);
        if (missingFields.length > 0) {
            return res.status(400).json({ msg: `Missing required fields: ${missingFields.join(', ')}` });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({ msg: 'Invalid email format' });
        }

        // 1. Check if user exists
        let user = await db.users.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. Create User account
        user = await db.users.insert({
            name,
            email,
            password: hashedPassword,
            role: 'doctor',
            hospitalId: req.user.hospitalId,
            createdAt: new Date()
        });

        // 3. Create Doctor professional profile
        const defaultAvailability = [
            { day: 'Monday', startTime: '09:00', endTime: '17:00' },
            { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
            { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
            { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
            { day: 'Friday', startTime: '09:00', endTime: '17:00' }
        ];

        const doctor = await db.doctors.insert({
            user: user._id,
            specialization,
            experience,
            qualifications,
            fee,
            hospitalId: req.user.hospitalId,
            availability: defaultAvailability,
            createdAt: new Date()
        });

        res.status(201).json(doctor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDoctorByAdmin = async (req, res) => {
    try {
        const { name, email, password, specialization, experience, qualifications, fee } = req.body;
        let doctor = await db.doctors.findOne({ _id: req.params.id, hospitalId: req.user.hospitalId });

        if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });

        // Update User part (name, email)
        const userUpdates = { name, email };
        if (password) {
            const salt = await bcrypt.genSalt(10);
            userUpdates.password = await bcrypt.hash(password, salt);
        }
        await db.users.update({ _id: doctor.user }, { $set: userUpdates });

        // Update Doctor profile part
        const doctorUpdates = { specialization, experience, qualifications, fee };
        await db.doctors.update({ _id: req.params.id }, { $set: doctorUpdates });
        
        doctor = await db.doctors.findOne({ _id: req.params.id });

        res.json(doctor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getDoctorDashboardData = async (req, res) => {
    try {
        let doctorProfile = await db.doctors.findOne({ user: req.user.id });
        if (!doctorProfile) return res.status(404).json({ msg: 'Doctor profile not found' });
        doctorProfile = await populate(doctorProfile, 'user', db.users, 'name');

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Fetch counts and appointments
        const totalAppointments = await db.appointments.count({ doctor: doctorProfile._id });
        let todayAppointments = await db.appointments.find({
            doctor: doctorProfile._id,
            date: { $gte: today, $lt: tomorrow }
        });
        todayAppointments = await populate(todayAppointments, 'patient', db.users, 'name email');
        // Sort manually as NeDB sort is different
        todayAppointments.sort((a, b) => (a.timeSlot > b.timeSlot ? 1 : -1));

        const pendingCount = await db.appointments.count({ doctor: doctorProfile._id, status: 'Pending' });

        // Fetch patient profiles for schedule
        const scheduleWithProfiles = await Promise.all(todayAppointments.map(async (app) => {
            const profile = await db.patients.findOne({ user: app.patient._id });
            return {
                ...app,
                patientProfile: profile
            };
        }));

        res.json({
            doctorName: doctorProfile.user?.name,
            stats: {
                totalAppointments,
                todayAppointments: todayAppointments.length,
                pendingAppointments: pendingCount
            },
            schedule: scheduleWithProfiles,
            availability: doctorProfile.availability || []
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateAvailability = async (req, res) => {
    try {
        const doctorProfile = await db.doctors.findOne({ user: req.user.id });
        if (!doctorProfile) return res.status(404).json({ msg: 'Doctor profile not found' });

        await db.doctors.update({ user: req.user.id }, { $set: { availability: req.body.availability } });
        res.json({ msg: 'Availability updated successfully', availability: req.body.availability });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteDoctor = async (req, res) => {
    try {
        const doctor = await db.doctors.findOne({ _id: req.params.id, hospitalId: req.user.hospitalId });
        if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });

        // 1. Cancel all future appointments for this doctor
        await db.appointments.update(
            { doctor: req.params.id, status: 'Pending' },
            { $set: { status: 'Cancelled', reason: 'Doctor is no longer available (Profile Removed)' } },
            { multi: true }
        );

        // 2. Delete associated user account
        await db.users.remove({ _id: doctor.user });
        
        // 3. Delete doctor profile
        await db.doctors.remove({ _id: req.params.id });

        res.json({ msg: 'Doctor and associated user account removed successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getDoctors, getDoctorProfile, updateDoctorProfile, addDoctor, updateDoctorByAdmin, getDoctorDashboardData, updateAvailability, deleteDoctor };



