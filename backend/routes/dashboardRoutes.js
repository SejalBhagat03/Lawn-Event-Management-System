const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { cacheData } = require('../middleware/redisMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/stats').get(protect, authorizeRoles('Admin', 'SuperAdmin'), cacheData('db:dashboard:stats', 3600), getDashboardStats);

module.exports = router;
