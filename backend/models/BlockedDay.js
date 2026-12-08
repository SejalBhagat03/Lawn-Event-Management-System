const mongoose = require('mongoose');

const blockedDaySchema = mongoose.Schema({
    date: { type: Date, required: true, unique: true },
    reason: { type: String, default: 'Maintenance' },
}, {
    timestamps: true
});

module.exports = mongoose.model('BlockedDay', blockedDaySchema);
