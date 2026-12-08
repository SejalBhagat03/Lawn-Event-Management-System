const express = require('express');
const router = express.Router();
const { getClients, createClient, updateClient, deleteClient, getClientBookings, checkPhone, getClientInsights } = require('../controllers/clientController');
const { protect } = require('../middleware/authMiddleware');
const { cacheData } = require('../middleware/redisMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
  .get(protect, authorizeRoles('Admin', 'SuperAdmin'), cacheData('db:clients', 86400), getClients)
  .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createClient);

router.route('/:id/bookings')
  .get(protect, authorizeRoles('Admin', 'SuperAdmin'), getClientBookings);

router.get('/check-phone/:phone', protect, authorizeRoles('Admin', 'SuperAdmin'), checkPhone);
router.get('/insights/:phone', protect, authorizeRoles('Admin', 'SuperAdmin'), getClientInsights);

router.route('/:id')
  .put(protect, authorizeRoles('Admin', 'SuperAdmin'), updateClient)
  .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deleteClient);

module.exports = router;