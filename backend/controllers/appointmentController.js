const { db, populate } = require('../db');

const generateBillNumber = async () => {
    const year = new Date().getFullYear();
    const count = await db.bills.count({});
    return `BILL-${year}-${String(count + 1).padStart(4, '0')}`;
};

const getAppointments = async (req, res) => {
    try {
        let query = { hospitalId: req.user.hospitalId };
        if (req.user.role === 'patient') {
            query.patient = req.user.id;
        } else if (req.user.role === 'doctor') {
            const doctor = await db.doctors.findOne({ user: req.user.id });
            if (doctor) {
                query.doctor = doctor._id;
            } else {
                return res.json([]);
            }
        }

        let appointments = await db.appointments.find(query);
        appointments = await populate(appointments, 'patient', db.users, 'name email');
        
        const populatedApps = await populate(appointments, 'doctor', db.doctors);
        for(let app of populatedApps) {
            await populate(app.doctor, 'user', db.users, 'name');
        }

        // For doctors/admin, add phone number from patient profile
        if (req.user.role === 'doctor' || req.user.role === 'admin') {
            const patientUserIds = populatedApps.map(a => a.patient?._id).filter(id => !!id);
            const patientProfiles = await db.patients.find({ user: { $in: patientUserIds } });

            populatedApps.forEach(app => {
                const profile = patientProfiles.find(p => p.user === app.patient?._id);
                if (app.patient && profile) {
                    app.patient.phone = profile.phone;
                }
            });
        }

        res.json(populatedApps.sort((a,b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const bookAppointment = async (req, res) => {
    try {
        const { doctor, date, timeSlot, reason, patientId } = req.body;

        // Check if slot is already taken
        const existing = await db.appointments.findOne({ doctor, date, timeSlot, status: { $ne: 'Cancelled' } });
        if (existing) {
            return res.status(400).json({ msg: 'This time slot is already booked for the selected doctor' });
        }

        const newAppointment = await db.appointments.insert({
            patient: (req.user.role === 'admin' && patientId) ? patientId : req.user.id,
            doctor,
            date,
            timeSlot,
            reason,
            status: 'Pending',
            hospitalId: req.user.hospitalId,
            createdAt: new Date()
        });

        // Auto-create bill for the appointment
        try {
            let doctorDetails = await db.doctors.findOne({ _id: doctor });
            doctorDetails = await populate(doctorDetails, 'user', db.users, 'name');
            const consultationFee = doctorDetails?.fee || 500;

            const billNumber = await generateBillNumber();
            const billData = {
                billNumber,
                patient: newAppointment.patient,
                appointment: newAppointment._id,
                doctor: doctor,
                items: [{
                    description: `Consultation Fee - ${doctorDetails?.specialization || 'General'}`,
                    quantity: 1,
                    unitPrice: consultationFee,
                    amount: consultationFee
                }],
                subtotal: consultationFee,
                tax: 0,
                discount: 0,
                totalAmount: consultationFee,
                paidAmount: 0,
                balanceAmount: consultationFee,
                paymentStatus: 'Pending',
                notes: `Auto-generated bill for appointment on ${new Date(date).toLocaleDateString()}`,
                createdBy: req.user.id,
                hospitalId: req.user.hospitalId,
                createdAt: new Date()
            };

            const bill = await db.bills.insert(billData);

            // Return appointment with bill info
            let appointmentWithBill = await db.appointments.findOne({ _id: newAppointment._id });
            appointmentWithBill = await populate(appointmentWithBill, 'patient', db.users, 'name email');
            appointmentWithBill = await populate(appointmentWithBill, 'doctor', db.doctors);
            await populate(appointmentWithBill.doctor, 'user', db.users, 'name');

            res.status(201).json({
                appointment: appointmentWithBill,
                bill: {
                    _id: bill._id,
                    billNumber: bill.billNumber,
                    totalAmount: bill.totalAmount,
                    paymentStatus: bill.paymentStatus
                },
                message: `Appointment booked successfully! Bill created for ₹${consultationFee}. Please complete payment to confirm appointment.`
            });
        } catch (billError) {
            console.error('Error creating bill:', billError);
            res.status(201).json({
                appointment: newAppointment,
                message: 'Appointment booked successfully! (Bill creation pending)'
            });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const appointment = await db.appointments.findOne({ _id: req.params.id });

        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        // Ensure the doctor owns this appointment or is admin
        if (req.user.role === 'doctor') {
            const doctor = await db.doctors.findOne({ user: req.user.id });
            if (appointment.doctor !== doctor._id) {
                return res.status(403).json({ msg: 'Not authorized' });
            }
        }

        await db.appointments.update({ _id: req.params.id }, { $set: { status } });
        const updatedApp = await db.appointments.findOne({ _id: req.params.id });
        res.json(updatedApp);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteAppointment = async (req, res) => {
    try {
        await db.appointments.remove({ _id: req.params.id });
        res.json({ msg: 'Appointment deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAppointments, bookAppointment, updateAppointmentStatus, deleteAppointment };

