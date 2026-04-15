const { db } = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const register = async (req, res) => {
    try {
        const { name, email, password, hospitalName, hospitalAddress } = req.body;

        let user = await db.users.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        // Hash password manually
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create Admin User
        user = await db.users.insert({
            name,
            email,
            password: hashedPassword,
            role: 'admin',
            upiId: '',
            createdAt: new Date()
        });

        // Create Hospital owned by this Admin
        const hospital = await db.hospitals.insert({
            name: hospitalName,
            address: hospitalAddress,
            owner: user._id,
            createdAt: new Date()
        });

        // Link Hospital to User
        await db.users.update({ _id: user._id }, { $set: { hospitalId: hospital._id } });
        user.hospitalId = hospital._id;

        const token = jwt.sign({ id: user._id, role: user.role, hospitalId: user.hospitalId }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.status(201).json({ token, user: { id: user._id, name, email, role: user.role, hospitalId: user.hospitalId } });
    } catch (err) {
        console.error('Registration Error:', err);
        res.status(500).json({ msg: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await db.users.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id, role: user.role, hospitalId: user.hospitalId }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, name: user.name, email, role: user.role, hospitalId: user.hospitalId } });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ msg: err.message });
    }
};

// Update admin profile
const updateProfile = async (req, res) => {
    try {
        const { name, upiId } = req.body;

        const user = await db.users.findOne({ _id: req.user.id });
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        const updates = {};
        if (name) updates.name = name;
        if (upiId !== undefined) updates.upiId = upiId;

        await db.users.update({ _id: req.user.id }, { $set: updates });
        const updatedUser = await db.users.findOne({ _id: req.user.id });

        res.json({
            msg: 'Profile updated successfully',
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                upiId: updatedUser.upiId
            }
        });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

module.exports = { register, login, updateProfile };
