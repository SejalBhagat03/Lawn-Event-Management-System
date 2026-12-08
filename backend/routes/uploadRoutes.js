// routes/uploadRoutes.js
const express = require('express');
const router  = express.Router();
const upload  = require('../middleware/uploadMiddleware');
const { uploadAadhaar } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// POST /api/upload/aadhaar
router.post('/aadhaar', protect, authorizeRoles('Admin', 'SuperAdmin'), upload.single('file'), uploadAadhaar);

module.exports = router;