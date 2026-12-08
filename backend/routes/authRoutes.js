const express = require('express');
const router = express.Router();
const { loginUser, logoutUser, getMe } = require('../controllers/authController');
const { createUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { loginLimiter } = require('../middleware/redisMiddleware');

router.post('/register', protect, authorizeRoles('Admin', 'Manager', 'SuperAdmin'), createUser);
router.post('/login', loginLimiter, loginUser);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getMe);

module.exports = router;
