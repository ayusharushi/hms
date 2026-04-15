const mongoose = require('mongoose');
const path = require('path');
const User = require('./backend/models/User');

const findDoctor = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/hms');
        const doctors = await User.find({ role: 'doctor' });
        console.log(JSON.stringify(doctors));
        await mongoose.connection.close();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

findDoctor();
