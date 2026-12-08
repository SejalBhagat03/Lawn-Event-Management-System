const express = require('express');
const router = express.Router();
const { getBlockedDays, addBlockedDay, removeBlockedDay } = require('../controllers/blockedDayController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', protect, authorizeRoles('Admin', 'SuperAdmin'), getBlockedDays);
router.post('/', protect, authorizeRoles('Admin', 'SuperAdmin'), addBlockedDay);
router.delete('/:id', protect, authorizeRoles('Admin', 'SuperAdmin'), removeBlockedDay);

module.exports = router;
