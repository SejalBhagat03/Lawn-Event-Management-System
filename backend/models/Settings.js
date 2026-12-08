const mongoose = require('mongoose');

const settingsSchema = mongoose.Schema({
  workingHours: {
    start: { type: String, default: '08:00' }, // 24-hr "HH:mm"
    end:   { type: String, default: '18:00' },
  },
  bufferTime:         { type: Number, default: 15 },  // minutes
  maxBookingDuration: { type: Number, default: 8 },   // hours
  minAdvanceMinutes:  { type: Number, default: 60 },  // minutes
  slotInterval:       { type: Number, default: 60 },  // minutes between generated slots
  blockedDates:       [{ type: Date }],               // stored as Date (start of day UTC)
  timezone:           { type: String, default: 'Asia/Kolkata' },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
