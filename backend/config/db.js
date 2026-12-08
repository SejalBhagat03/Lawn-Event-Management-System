const mongoose = require('mongoose');
const dns = require('node:dns');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    const dnsServers = (process.env.DNS_SERVERS || '')
      .split(',')
      .map(server => server.trim())
      .filter(Boolean);
    if (dnsServers.length) {
      dns.setServers(dnsServers);
    }

    await mongoose.connect(process.env.MONGO_URI);
    logger.info('MongoDB Atlas connected');
  } catch (err) {
    logger.error('DB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;