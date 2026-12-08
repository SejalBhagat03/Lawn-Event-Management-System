const { createClient } = require('redis');
const logger = require('../utils/logger');

let redisClient = null;
let redisAvailable = false;

const connectRedis = async () => {
  try {
    const client = createClient({
      url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
      socket: { reconnectStrategy: false }
    });

    client.on('error', () => {});

    await client.connect();
    redisClient = client;
    redisAvailable = true;
    logger.info('[Redis] Connected successfully');
  } catch (err) {
    redisAvailable = false;
    redisClient = null;
    logger.error('[Redis] Not available. Running without cache.');
  }
};

const getRedisClient = () => redisAvailable ? redisClient : null;

module.exports = { connectRedis, getRedisClient, redisClient: { 
  get: (...args) => getRedisClient()?.get(...args) ?? Promise.resolve(null),
  setEx: (...args) => getRedisClient()?.setEx(...args) ?? Promise.resolve(null),
}};