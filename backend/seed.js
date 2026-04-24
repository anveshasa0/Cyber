const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected for seeding'))
    .catch((err) => console.log('MongoDB connection error:', err));

const importData = async () => {
    try {
        await User.deleteMany({ email: 'admin@cyberdefender.com' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        await User.create({
            user_id: 'ADMIN-001',
            name: 'System Admin',
            email: 'admin@cyberdefender.com',
            phone: '0000000000',
            password: hashedPassword,
            isAdmin: true
        });

        console.log('Admin user seeded successfully!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
