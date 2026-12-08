const express = require('express');
const router = express.Router();
const { listUsers, createUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, authorizeRoles('Admin', 'Manager', 'SuperAdmin'), listUsers)
    .post(protect, authorizeRoles('Admin', 'Manager', 'SuperAdmin'), createUser);

module.exports = router;
