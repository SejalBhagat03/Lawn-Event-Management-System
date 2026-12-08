const express = require('express');
const router  = express.Router();

const {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking,
  checkAvailability,
  addPayment,
} = require('../controllers/bookingController');

const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// GET /bookings/check-availability?date=&startTime=&endTime=
// Must be declared BEFORE /:id so Express doesn't treat "check-availability" as an id param
router.get('/check-availability', protect, authorizeRoles('Admin', 'SuperAdmin'), checkAvailability);

router.route('/')
  .get(protect, getBookings)
  .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createBooking);

router.route('/:id')
  .put(protect, authorizeRoles('Admin', 'Manager', 'SuperAdmin'), updateBooking)
  .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deleteBooking);

router.post('/:id/payments', protect, authorizeRoles('Admin', 'SuperAdmin'), addPayment);

module.exports = router;