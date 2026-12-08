const express = require('express');
const router = express.Router();
const { saveToken } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware'); // Adjust if middleware is named differently

// POST /api/notifications/save-token - Register FCM Token
router.post('/save-token', protect, saveToken);

module.exports = router;
