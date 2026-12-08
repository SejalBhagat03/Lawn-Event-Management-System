const admin = require('firebase-admin');
const FcmToken = require('../models/fcmTokenModel');
const User = require('../models/userModel');
const logger = require('../utils/logger');

/**
 * Save or update a user's FCM token (UPSERT)
 */
const saveToken = async (req, res) => {
  try {
    const { token, deviceType } = req.body;
    const userId = req.user.id; // From JWT middleware

    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    // Upsert logic: Update lastUsed if exists, otherwise create
    await FcmToken.findOneAndUpdate(
      { token },
      { 
        userId, 
        token, 
        deviceType: deviceType || 'web',
        lastUsed: new Date() 
      },
      { upsert: true, returnDocument: 'after' }
    );

    res.status(200).json({ message: 'FCM Token registered successfully' });
  } catch (error) {
    logger.error('Error in saveToken:', error);
    res.status(500).json({ message: 'Failed to register token' });
  }
};

/**
 * Send Multicast Notification to all Admin users
 */
const sendPushToAdmins = async (title, body, data = {}) => {
  try {
    // 1. Get all admin users
    const admins = await User.find({ role: { $in: ['Admin', 'Manager', 'SuperAdmin'] } }).select('_id');
    const adminIds = admins.map(a => a._id);

    if (adminIds.length === 0) return;

    // 2. Get ALL tokens for these admins (Deduplicated)
    // We want it on ALL devices (Mobile + Desktop)
    const tokenDocs = await FcmToken.find({ userId: { $in: adminIds } });
    const tokens = tokenDocs.map(td => td.token);
    const uniqueTokens = [...new Set(tokens)];

    if (uniqueTokens.length === 0) {
      logger.info('No FCM tokens found for admins. Skipping push.');
      return;
    }

    // 3. Prepare HYBRID message
    // Using 'notification' for Mobile reliability + 'tag' for deduplication
    const message = {
      notification: { 
        title: title || 'New Booking', 
        body: body || 'Check your dashboard.'
      },
      data: {
        ...data,
        click_action: data.click_action || '/bookings'
      },
      tokens: uniqueTokens,
      webpush: {
        notification: {
          icon: '/Logo1.png',
          badge: '/Logo1.png',
          tag: data.type || 'new_booking', // CRITICAL: This prevents double notifications on the same device
          renotify: true,
          requireInteraction: true
        },
        headers: {
          TTL: '86400',
          Urgency: 'high'
        }
      }
    };

    // 4. Send Multicast
    const response = await admin.messaging().sendEachForMulticast(message);
    
    logger.info(`FCM Hybrid Multicast sent: ${response.successCount} success, ${response.failureCount} failure`);

    // 5. Cleanup invalid tokens
    if (response.failureCount > 0) {
      const tokensToRemove = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const errorCode = resp.error.code;
          if (errorCode === 'messaging/invalid-registration-token' || 
              errorCode === 'messaging/registration-token-not-registered') {
            tokensToRemove.push(uniqueTokens[idx]);
          }
        }
      });

      if (tokensToRemove.length > 0) {
        await FcmToken.deleteMany({ token: { $in: tokensToRemove } });
        logger.info(`Cleaned up ${tokensToRemove.length} invalid FCM tokens`);
      }
    }

    return response;
  } catch (error) {
    logger.error('Error in sendPushToAdmins:', error);
  }
};

module.exports = {
  saveToken,
  sendPushToAdmins
};
