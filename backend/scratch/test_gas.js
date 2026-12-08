const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const testGas = async () => {
  const url = process.env.APPSCRIPT_URL;
  const owner = process.env.OWNER_EMAIL;
  
  console.log('Testing GAS with URL:', url);

  const payload = {
    booking: {
      client: 'TEST CLIENT',
      email:  owner,
      phone:  '9876543210',
      pkg:    'Test Package',
      amount: 'Rs. 1,000',
      bookingId: '#TEST-123'
    },
    pakka: {
      invoiceId: 'ZOO-2026-TEST',
      issued:    '25 Apr 2026',
      baseAmount: 1000,
      finalAmount: 1180,
      gstRate: 18
    },
    kaccha: {
      invoiceId: 'QUO-TEST',
      issued:    '25 Apr 2026',
      baseAmount: 0,
      finalAmount: 0,
      discount: 0
    }
  };

  try {
    const res = await axios.post(url, payload, { headers: { 'Content-Type': 'application/json' } });
    console.log('Response:', JSON.stringify(res.data));
  } catch (err) {
    console.error('Error:', err.message);
  }
};

testGas();
