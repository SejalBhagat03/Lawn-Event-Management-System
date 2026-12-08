const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const Client = require('../backend/models/clientModel');

async function forceCreate() {
  try {
    console.log('Connecting to DB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const name = 'Sejal Bhagat';
    const phone = '9022644273';
    
    // Check if exists
    const existing = await Client.findOne({ name });
    if (existing) {
      console.log('Client already exists:', existing.name);
      process.exit(0);
    }

    const clientId = `C${Date.now().toString().slice(-3)}`;
    const client = await Client.create({
      clientId,
      name,
      phone,
      email: 'sejalbhagat0308@gmail.com',
      status: 'active',
      since: 'May 2026'
    });

    console.log('Successfully force-created client:', client.name);
    process.exit(0);
  } catch (err) {
    console.error('Force create failed:', err);
    process.exit(1);
  }
}

forceCreate();
