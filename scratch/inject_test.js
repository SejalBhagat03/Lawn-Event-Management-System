const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const Booking = require('../backend/models/Booking');

async function injectTest() {
  try {
    console.log('Connecting to DB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const bookingId = `#TEST${Date.now().toString().slice(-4)}`;
    const testBooking = await Booking.create({
      bookingId,
      client: 'TEST CLIENT',
      email: 'test@example.com',
      pkg: 'Big Lawn Basic Packages',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'upcoming'
    });

    console.log('Successfully injected test booking:', testBooking.bookingId);
    process.exit(0);
  } catch (err) {
    console.error('Injection failed:', err);
    process.exit(1);
  }
}

injectTest();
