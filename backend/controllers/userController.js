const bcrypt = require('bcryptjs');
const User = require('../models/userModel');

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listUsers = async (req, res, next) => {
    try {
        const roleFilter = req.user.role === 'SuperAdmin'
            ? { role: { $in: ['SuperAdmin', 'Admin', 'Manager', 'Staff'] } }
            : req.user.role === 'Admin'
                ? { role: { $in: ['Manager', 'Staff'] } }
                : { role: 'Staff' };
        const users = await User.find(roleFilter, 'name email role createdAt')
            .sort({ name: 1 })
            .lean();
        res.status(200).json(users);
    } catch (error) {
        next(error);
    }
};

const createUser = async (req, res, next) => {
    try {
        const body = req.body || {};
        const { name, email, password } = body;
        const requestedRole = body.role || 'Staff';
        const normalizedName = typeof name === 'string' ? name.trim() : '';
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedName || !normalizedEmail || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required' });
        }
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters long' });
        }
        const allowedRoles = req.user.role === 'SuperAdmin'
            ? ['Admin', 'Manager', 'Staff']
            : req.user.role === 'Admin'
                ? ['Manager', 'Staff']
                : ['Staff'];
        if (!allowedRoles.includes(requestedRole)) {
            return res.status(403).json({ message: 'You cannot create an account with that role' });
        }

        if (await User.exists({ email: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i') })) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            role: requestedRole,
        });

        return res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        return next(error);
    }
};

module.exports = { listUsers, createUser };
