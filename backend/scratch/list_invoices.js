// backend/scratch/list_invoices.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });
const Invoice = require('../models/invoiceModel');

async function list() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const invoices = await Invoice.find({}).sort({ createdAt: -1 }).limit(10);
    console.log('--- LATEST 10 INVOICES ---');
    invoices.forEach(inv => {
      console.log(`[${inv.invoiceType}] ID: ${inv.invoiceId} | Client: ${inv.client} | Amount: ${inv.amount} | Deleted: ${inv.isDeleted}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
list();
