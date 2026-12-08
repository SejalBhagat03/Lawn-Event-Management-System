const { redisClient, connectRedis } = require('./config/redis');
const { clearCache } = require('./middleware/redisMiddleware');
const logger = require('./utils/logger');
const dotenv = require('dotenv');

dotenv.config();

const run = async () => {
    try {
        await connectRedis();
        logger.info('Clearing all caches...');
        await clearCache('db:dashboard');
        await clearCache('db:clients');
        await clearCache('db:invoices');
        await clearCache('db:bookings');
        logger.info('Caches cleared successfully.');
        process.exit(0);
    } catch (err) {
        logger.error('Error:', err.message);
        process.exit(1);
    }
};

run();
