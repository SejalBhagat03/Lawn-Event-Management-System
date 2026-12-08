const { getRedisClient } = require('../config/redis');
const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// ─── Cache Middleware ─────────────────────────────────────────────────────────
const cacheData = (keyPrefix, expiration = 3600) => {
    return async (req, res, next) => {
        try {
            const client = getRedisClient();
            if (!client) return next();

            const key = `${keyPrefix}:${req.originalUrl || req.url}`;
            const cachedResponse = await client.get(key);

            if (cachedResponse) {
                return res.json(JSON.parse(cachedResponse));
            } else {
                const originalJson = res.json.bind(res);
                res.json = (body) => {
                    const c = getRedisClient();
                    if (c) c.setEx(key, expiration, JSON.stringify(body));
                    originalJson(body);
                };
                next();
            }
        } catch (err) {
            logger.error('[Redis] Cache middleware error:', err.message);
            next();
        }
    };
};

// ─── Clear Cache ──────────────────────────────────────────────────────────────
const clearCache = async (keyPattern) => {
    try {
        const client = getRedisClient();
        if (!client) return;
        const keys = await client.keys(`${keyPattern}*`);
        if (keys.length > 0) await client.del(keys);
    } catch (err) {
        logger.error('[Redis] Clear cache error:', err.message);
    }
};

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
        const client = getRedisClient();
        return !client || req.path.startsWith('/auth');
    },
    store: (() => {
        const client = getRedisClient();
        if (!client) return undefined;
        const RedisStore = require('rate-limit-redis').default;
        return new RedisStore({ sendCommand: (...args) => client.sendCommand(args) });
    })(),
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: { message: 'Too many login attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => {
        const client = getRedisClient();
        return !client;
    },
    store: (() => {
        const client = getRedisClient();
        if (!client) return undefined;
        const RedisStore = require('rate-limit-redis').default;
        return new RedisStore({ sendCommand: (...args) => client.sendCommand(args) });
    })(),
});

module.exports = { cacheData, clearCache, apiLimiter, loginLimiter };