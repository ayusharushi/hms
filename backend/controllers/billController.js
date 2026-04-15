const { db, populate, generateBillNumber } = require('../db');

// Create new bill
const createBill = async (req, res) => {
    try {
        const { patient, appointment, doctor, items, tax, discount, notes, paymentMethod, paidAmount } = req.body;

        // Calculate amounts
        const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
        const taxAmount = (subtotal * (tax || 0)) / 100;
        const totalAmount = subtotal + taxAmount - (discount || 0);
        const paid = paidAmount || 0;
        const balanceAmount = totalAmount - paid;

        // Determine payment status
        let paymentStatus = 'Pending';
        if (paid >= totalAmount) {
            paymentStatus = 'Paid';
        } else if (paid > 0) {
            paymentStatus = 'Partial';
        }

        const billNumber = await generateBillNumber();
        const billData = {
            billNumber,
            patient: patient,
            appointment: appointment,
            doctor: doctor,
            items: items,
            subtotal,
            tax: tax || 0,
            discount: discount || 0,
            totalAmount,
            paidAmount: paid,
            balanceAmount,
            paymentStatus,
            paymentMethod,
            notes,
            createdBy: req.user.id,
            hospitalId: req.user.hospitalId,
            createdAt: new Date()
        };

        const bill = await db.bills.insert(billData);

        let populatedBill = await db.bills.findOne({ _id: bill._id });
        populatedBill = await populate(populatedBill, 'patient', db.users, 'name email');
        populatedBill = await populate(populatedBill, 'doctor', db.doctors);
        if (populatedBill.doctor) {
            await populate(populatedBill.doctor, 'user', db.users, 'name');
        }
        populatedBill = await populate(populatedBill, 'createdBy', db.users, 'name upiId');

        res.status(201).json(populatedBill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all bills
const getBills = async (req, res) => {
    try {
        let query = {};
        if (req.user.hospitalId) query.hospitalId = req.user.hospitalId;
        if (req.user.role === 'patient') query.patient = req.user.id;
        if (req.query.status) query.paymentStatus = req.query.status;
        if (req.query.patientId && req.user.role === 'admin') query.patient = req.query.patientId;

        let bills = await db.bills.find(query);
        console.log(`Fetched ${bills.length} bills for user: ${req.user.id} (role: ${req.user.role})`);
        
        bills = await populate(bills, 'patient', db.users, 'name email');
        
        let populatedBills = await populate(bills, 'doctor', db.doctors);
        for(let b of populatedBills) {
            if (b.doctor) await populate(b.doctor, 'user', db.users, 'name');
        }
        populatedBills = await populate(populatedBills, 'createdBy', db.users, 'name');

        res.json(populatedBills.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get bill by ID
const getBillById = async (req, res) => {
    try {
        let bill = await db.bills.findOne({ _id: req.params.id });
        if (!bill) return res.status(404).json({ msg: 'Bill not found' });

        if (req.user.role === 'patient' && bill.patient !== req.user.id) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        bill = await populate(bill, 'patient', db.users, 'name email');
        bill = await populate(bill, 'doctor', db.doctors);
        if (bill.doctor) await populate(bill.doctor, 'user', db.users, 'name');
        bill = await populate(bill, 'appointment', db.appointments);
        bill = await populate(bill, 'createdBy', db.users, 'name');
        bill = await populate(bill, 'hospitalId', db.hospitals, 'name address contact');

        const patientProfile = await db.patients.findOne({ user: bill.patient?._id || bill.patient });
        bill.patientProfile = patientProfile;

        res.json(bill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update bill
const updateBill = async (req, res) => {
    try {
        const { items, tax, discount, notes } = req.body;
        let bill = await db.bills.findOne({ _id: req.params.id });
        if (!bill) return res.status(404).json({ msg: 'Bill not found' });

        const updates = {};
        if (items) {
            updates.items = items;
            updates.subtotal = items.reduce((sum, item) => sum + item.amount, 0);
        } else {
            updates.subtotal = bill.subtotal;
        }

        updates.tax = tax !== undefined ? tax : bill.tax;
        updates.discount = discount !== undefined ? discount : bill.discount;
        if (notes !== undefined) updates.notes = notes;

        const taxAmount = (updates.subtotal * updates.tax) / 100;
        updates.totalAmount = updates.subtotal + taxAmount - updates.discount;
        updates.balanceAmount = updates.totalAmount - bill.paidAmount;

        if (bill.paidAmount >= updates.totalAmount) updates.paymentStatus = 'Paid';
        else if (bill.paidAmount > 0) updates.paymentStatus = 'Partial';
        else updates.paymentStatus = 'Pending';

        await db.bills.update({ _id: req.params.id }, { $set: updates });
        
        let updatedBill = await db.bills.findOne({ _id: req.params.id });
        updatedBill = await populate(updatedBill, 'patient', db.users, 'name email');
        updatedBill = await populate(updatedBill, 'doctor', db.doctors);
        if (updatedBill.doctor) await populate(updatedBill.doctor, 'user', db.users, 'name');
        updatedBill = await populate(updatedBill, 'createdBy', db.users, 'name upiId');

        res.json(updatedBill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Record payment
const recordPayment = async (req, res) => {
    try {
        const { amount, paymentMethod } = req.body;
        let bill = await db.bills.findOne({ _id: req.params.id });
        if (!bill) return res.status(404).json({ msg: 'Bill not found' });

        const newPaidAmount = bill.paidAmount + amount;
        const newBalanceAmount = bill.totalAmount - newPaidAmount;

        const updates = { 
            paidAmount: newPaidAmount, 
            balanceAmount: newBalanceAmount > 0 ? newBalanceAmount : 0 
        };
        if (paymentMethod) updates.paymentMethod = paymentMethod;

        const wasFullyPaid = newPaidAmount >= bill.totalAmount;
        if (wasFullyPaid) updates.paymentStatus = 'Paid';
        else if (newPaidAmount > 0) updates.paymentStatus = 'Partial';

        await db.bills.update({ _id: req.params.id }, { $set: updates });

        if (wasFullyPaid && bill.appointment) {
            try {
                const appointment = await db.appointments.findOne({ _id: bill.appointment });
                if (appointment && appointment.status === 'Pending') {
                    await db.appointments.update({ _id: bill.appointment }, { $set: { status: 'Confirmed' } });
                }
            } catch (appointmentError) {
                console.error('Error confirming appointment:', appointmentError);
            }
        }

        let updatedBill = await db.bills.findOne({ _id: req.params.id });
        updatedBill = await populate(updatedBill, 'patient', db.users, 'name email');
        updatedBill = await populate(updatedBill, 'doctor', db.doctors);
        if (updatedBill.doctor) await populate(updatedBill.doctor, 'user', db.users, 'name');
        updatedBill = await populate(updatedBill, 'createdBy', db.users, 'name upiId');

        res.json(updatedBill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete bill
const deleteBill = async (req, res) => {
    try {
        await db.bills.remove({ _id: req.params.id });
        res.json({ msg: 'Bill deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { createBill, getBills, getBillById, updateBill, recordPayment, deleteBill };
