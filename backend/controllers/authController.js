const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const { getRedisClient } = require('../config/redis');

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '30d',
    });
};

const loginUser = async (req, res, next) => {
    try {
        const body = req.body || {};
        const email = typeof body.email === 'string' ? body.email.trim() : '';
        const password = typeof body.password === 'string' ? body.password : '';
        const user = email
            ? await User.findOne({ email: new RegExp(`^${escapeRegex(email)}$`, 'i') })
            : null;

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401);
            throw new Error('Invalid credentials');
        }
    } catch (error) {
        next(error);
    }
};

const logoutUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer') ? authHeader.split(' ')[1] : null;
        
        if (!token) {
            return res.status(200).json({ message: 'No token found, already logged out' });
        }

        const client = getRedisClient();
        if (client) {
            await client.setEx(`bl_${token}`, 2592000, 'blacklisted');
        }
        res.status(200).json({ message: 'User logged out successfully' });
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        res.status(200).json(req.user);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    loginUser,
    logoutUser,
    getMe,
};
