const mongoose = require('mongoose');

const fcmTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true,
    unique: true // Prevent duplicate tokens
  },
  deviceType: {
    type: String,
    default: 'web'
  },
  lastUsed: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for faster lookups by userId
fcmTokenSchema.index({ userId: 1 });

module.exports = mongoose.model('FcmToken', fcmTokenSchema);
