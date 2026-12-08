const BlockedDay = require('../models/BlockedDay');
const { clearCache } = require('../middleware/redisMiddleware');

const getBlockedDays = async (req, res, next) => {
  try {
    const days = await BlockedDay.find().sort({ date: 1 });
    res.status(200).json(days);
  } catch (error) {
    next(error);
  }
};

const addBlockedDay = async (req, res, next) => {
  try {
    const { date, reason } = req.body;
    const blocked = await BlockedDay.create({ date, reason });
    await clearCache('db:dashboard');
    res.status(201).json(blocked);
  } catch (error) {
    next(error);
  }
};

const removeBlockedDay = async (req, res, next) => {
  try {
    await BlockedDay.findByIdAndDelete(req.params.id);
    await clearCache('db:dashboard');
    res.status(200).json({ message: 'Day unblocked' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBlockedDays, addBlockedDay, removeBlockedDay };
