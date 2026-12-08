// backend/scratch/test_invoice.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

const Booking = require('../models/Booking');
const Invoice = require('../models/invoiceModel');
const Counter = require('../models/counterModel');
const { calculateSplitInvoices } = require('../services/billingEngine');

async function test() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    // 1. Find a recent booking
    const booking = await Booking.findOne().sort({ createdAt: -1 });
    if (!booking) {
      console.log('No bookings found to test with.');
      return;
    }
    console.log(`Testing with Booking ID: ${booking._id} (${booking.client})`);

    const totalAmount = parseFloat(booking.totalAmount) || 0;
    const gstBase = 1000; // Test with 1000 GST base

    console.log(`Splitting: Total=${totalAmount}, GST Base=${gstBase}`);
    const split = calculateSplitInvoices(totalAmount, gstBase);
    
    console.log('Split Result:', JSON.stringify(split.summary, null, 2));

    // 2. Try creating Pakka
    console.log('Attempting to create Pakka invoice...');
    const pakka = new Invoice({
      ...split.pakka,
      invoiceId: 'TEST-PAKKA-' + Date.now(),
      bookingId: booking._id,
      client:    booking.client,
      amount:    '₹' + split.pakka.finalAmount,
      finalAmount: split.pakka.finalAmount
    });
    
    await pakka.save();
    console.log('✅ Pakka created successfully.');

    // 3. Try creating Kaccha
    console.log('Attempting to create Kaccha invoice...');
    const kaccha = new Invoice({
      ...split.kaccha,
      invoiceId: 'TEST-KACCHA-' + Date.now(),
      bookingId: booking._id,
      client:    booking.client,
      amount:    '₹' + split.kaccha.finalAmount,
      finalAmount: split.kaccha.finalAmount
    });
    
    await kaccha.save();
    console.log('✅ Kaccha created successfully.');

    process.exit(0);
  } catch (err) {
    console.error('❌ ERROR DURING INVOICE GENERATION:');
    console.error(err.stack || err);
    process.exit(1);
  }
}

test();
