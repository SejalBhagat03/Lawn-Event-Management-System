// routes/trashRoutes.js
const express = require('express');
const router  = express.Router();
const { getTrash, restoreTrash, permanentDelete, emptyTrash } = require('../controllers/trashController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All trash operations are admin-protected
router.get('/',                   protect, authorizeRoles('Admin', 'SuperAdmin'), getTrash);
router.post('/restore/:id',       protect, authorizeRoles('Admin', 'SuperAdmin'), restoreTrash);
router.delete('/empty',           protect, authorizeRoles('Admin', 'SuperAdmin'), emptyTrash);
router.delete('/delete/:id',      protect, authorizeRoles('Admin', 'SuperAdmin'), permanentDelete);

module.exports = router;