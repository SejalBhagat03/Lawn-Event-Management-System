const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Booking = require('./models/Booking');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

dotenv.config();

const checkDB = async () => {
    try {
        await connectDB();
        const bookings = await Booking.find();
        logger.log(JSON.stringify(bookings, null, 2));
        process.exit();
    } catch (error) {
        logger.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

checkDB();
