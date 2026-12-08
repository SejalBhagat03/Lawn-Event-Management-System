const express = require('express');
const router = express.Router();
const { getPackages, getPackageById, createPackage, updatePackage, deletePackage } = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');
const { cacheData } = require('../middleware/redisMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
  .get(getPackages)
  .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createPackage);

router.route('/:id')
  .get(getPackageById)
  .put(protect, authorizeRoles('Admin', 'SuperAdmin'), updatePackage)
  .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deletePackage);

module.exports = router;