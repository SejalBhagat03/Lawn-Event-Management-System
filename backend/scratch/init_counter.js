// backend/scratch/init_counter.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });
const Counter = require('../models/counterModel');

async function init() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const exists = await Counter.findOne({ id: 'invoiceId' });
    if (!exists) {
      await Counter.create({ id: 'invoiceId', seq: 0 });
      console.log('✅ Counter initialized to 0.');
    } else {
      console.log('ℹ️ Counter already exists at seq:', exists.seq);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
init();
