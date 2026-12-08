const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const Client = require('../backend/models/clientModel');
const Booking = require('../backend/models/Booking');

async function audit() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    const clientCount = await Client.countDocuments({ isDeleted: { $ne: true } });
    const bookingCount = await Booking.countDocuments({ isDeleted: { $ne: true } });
    
    const clients = await Client.find({ isDeleted: { $ne: true } }).select('name phone email').limit(5);
    const bookings = await Booking.find({ isDeleted: { $ne: true } }).select('client date').limit(5);

    console.log('--- DB AUDIT RESULTS ---');
    console.log('Total Active Clients:', clientCount);
    console.log('Total Active Bookings:', bookingCount);
    console.log('Latest Clients:', clients);
    console.log('Latest Bookings:', bookings);
    console.log('------------------------');

    process.exit(0);
  } catch (err) {
    console.error('Audit failed:', err);
    process.exit(1);
  }
}

audit();
