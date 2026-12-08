const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/userModel');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

dotenv.config();

const listUsers = async () => {
    try {
        await connectDB();
        const users = await User.find({}, 'name email role');
        console.log('Users in DB:');
        console.log(JSON.stringify(users, null, 2));
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

listUsers();
