const { db, populate } = require('../db');

const getHospitalStats = async (req, res) => {
    try {
        const hospitalId = req.user.hospitalId;

        const [doctorCount, patientCount, appointmentCount] = await Promise.all([
            db.doctors.count({ hospitalId }),
            db.patients.count({ hospitalId }),
            db.appointments.count({ hospitalId })
        ]);

        let recentAppointments = await db.appointments.find({ hospitalId });
        recentAppointments = await populate(recentAppointments.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5), 'patient', db.users, 'name');
        recentAppointments = await populate(recentAppointments, 'doctor', db.doctors);
        for(let app of recentAppointments) {
            if (app.doctor) await populate(app.doctor, 'user', db.users, 'name');
        }

        res.json({
            stats: {
                doctors: doctorCount,
                patients: patientCount,
                appointments: appointmentCount
            },
            recentAppointments
        });
    } catch (err) {
        console.error('Stats Error:', err);
        res.status(500).json({ msg: err.message });
    }
};

const getHospital = async (req, res) => {
    try {
        const hospital = await db.hospitals.findOne({ _id: req.user.hospitalId });
        if (!hospital) return res.status(404).json({ msg: 'Hospital not found' });
        res.json(hospital);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

const updateHospital = async (req, res) => {
    try {
        const { name, address, contact } = req.body;
        const hospital = await db.hospitals.findOne({ _id: req.user.hospitalId });
        if (!hospital) return res.status(404).json({ msg: 'Hospital not found' });

        const updates = {};
        if (name) updates.name = name;
        if (address) updates.address = address;
        if (contact) updates.contact = contact;

        await db.hospitals.update({ _id: req.user.hospitalId }, { $set: updates });
        const updatedHospital = await db.hospitals.findOne({ _id: req.user.hospitalId });
        
        res.json(updatedHospital);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

module.exports = { getHospitalStats, getHospital, updateHospital };
