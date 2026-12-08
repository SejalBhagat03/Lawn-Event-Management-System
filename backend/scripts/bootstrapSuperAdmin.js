const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/userModel');

dotenv.config();

const bootstrapSuperAdmin = async () => {
    const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
    const name = process.env.SUPERADMIN_NAME?.trim();
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!email) {
        throw new Error('Set SUPERADMIN_EMAIL to an existing account email, or provide it with SUPERADMIN_NAME and SUPERADMIN_PASSWORD to create the account.');
    }

    await connectDB();

    const existing = await User.findOne({ email });
    const currentSuperAdmin = await User.findOne({ role: 'SuperAdmin' });
    if (currentSuperAdmin && currentSuperAdmin._id.toString() !== existing?._id.toString()) {
        throw new Error('A SuperAdmin already exists. Bootstrap is restricted to the initial SuperAdmin only.');
    }

    if (existing) {
        if (existing.role === 'SuperAdmin') {
            console.log('This account is already the SuperAdmin.');
            return;
        }
        existing.role = 'SuperAdmin';
        await existing.save();
        console.log(`Promoted the existing account ${email} to SuperAdmin.`);
        return;
    }

    if (!name || !password || password.length < 8) {
        throw new Error('To create a new account, set SUPERADMIN_NAME and a SUPERADMIN_PASSWORD of at least 8 characters.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword, role: 'SuperAdmin' });
    console.log(`Created the initial SuperAdmin account ${email}.`);
};

bootstrapSuperAdmin()
    .catch(error => {
        console.error(`SuperAdmin bootstrap failed: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
