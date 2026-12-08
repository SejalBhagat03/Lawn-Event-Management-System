const express = require('express');
const router = express.Router();
const {
  getAllServices, createService, updateService, deleteService
} = require('../controllers/serviceController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/',       protect, authorizeRoles('Admin', 'SuperAdmin'), getAllServices);
router.post('/',      protect, authorizeRoles('Admin', 'SuperAdmin'), createService);
router.put('/:id',    protect, authorizeRoles('Admin', 'SuperAdmin'), updateService);
router.delete('/:id', protect, authorizeRoles('Admin', 'SuperAdmin'), deleteService);

module.exports = router;