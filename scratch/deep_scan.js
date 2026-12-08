const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const Client = require('../backend/models/clientModel');

async function deepScan() {
  try {
    console.log('Connecting to DB...');
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
    console.log('Connected!');

    const allClients = await Client.find({});
    console.log('--- DEEP SCAN RESULTS ---');
    console.log('Total Clients in DB (including deleted):', allClients.length);
    allClients.forEach(c => {
      console.log(`- ${c.name} (${c.phone}) | isDeleted: ${c.isDeleted}`);
    });
    console.log('------------------------');

    process.exit(0);
  } catch (err) {
    console.error('Deep Scan failed:', err);
    process.exit(1);
  }
}

deepScan();
