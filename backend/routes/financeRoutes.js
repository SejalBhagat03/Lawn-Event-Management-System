const express = require('express');
const router = express.Router();
const { getFinanceStats } = require('../controllers/financeController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/stats', protect, authorizeRoles('Admin', 'SuperAdmin'), getFinanceStats);

module.exports = router;
