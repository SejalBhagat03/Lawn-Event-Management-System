const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const logger = require('../utils/logger');
const { getRedisClient } = require('../config/redis');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            // logger.log('[Auth] Token prefix:', token.substring(0, 10));

            const client = getRedisClient();
            const isBlacklisted = client 
                ? await client.get(`bl_${token}`).catch(() => null)
                : null;

            if (isBlacklisted) {
                logger.warn('[Auth] Token blacklisted');
                res.status(401);
                throw new Error('Not authorized, token revoked');
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                res.status(401);
                return next(new Error('Not authorized, user no longer exists'));
            }
            return next();
        } catch (error) {
            logger.error('[Auth] Verification failed:', error.message);
            res.status(401);
            return next(new Error(`Not authorized: ${error.message}`));
        }
    }

    if (!token) {
        logger.warn('[Auth] No token provided');
        res.status(401);
        return next(new Error('Not authorized, no token provided'));
    }
};

const protectOrPdfSecret = (req, res, next) => {
    if (process.env.PDF_SECRET && req.query.secret === process.env.PDF_SECRET) {
        req.isPdfRequest = true;
        return next();
    }
    return protect(req, res, next);
};

module.exports = { protect, protectOrPdfSecret };