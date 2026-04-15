const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hms');

        // Clear existing data
        await User.deleteMany({ role: 'doctor' });
        await Doctor.deleteMany({});

        const doctorUser = new User({
            name: 'Dr. Smith',
            email: 'smith@hms.com',
            password: 'password123',
            role: 'doctor'
        });
        await doctorUser.save();

        const doctorProfile = new Doctor({
            user: doctorUser._id,
            specialization: 'Cardiology',
            experience: 15,
            qualifications: 'MD, PhD',
            fee: 100,
            availability: [
                { day: 'Monday', startTime: '09:00', endTime: '17:00' },
                { day: 'Wednesday', startTime: '09:00', endTime: '17:00' }
            ]
        });
        await doctorProfile.save();

        console.log('Data Seeded Successfully');
        process.exit();
    } catch (err) {
        console.error('Seeding Error: ', err);
        process.exit(1);
    }
};

seedData();
