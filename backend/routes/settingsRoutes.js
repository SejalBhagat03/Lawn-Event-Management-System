const express = require('express');
const router  = express.Router();
const { fetchSettings, saveSettings } = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/',  protect, authorizeRoles('Admin', 'SuperAdmin'), fetchSettings);
router.put('/',  protect, authorizeRoles('Admin', 'SuperAdmin'), saveSettings);

module.exports = router;
