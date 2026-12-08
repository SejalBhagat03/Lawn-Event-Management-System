const express = require('express');
const router = express.Router();
const { getCrew, createCrewMember, updateCrewMember, deleteCrewMember } = require('../controllers/crewController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, authorizeRoles('Admin', 'SuperAdmin'), getCrew)
    .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createCrewMember);

router.route('/:id')
    .put(protect, authorizeRoles('Admin', 'SuperAdmin'), updateCrewMember)
    .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deleteCrewMember);

module.exports = router;