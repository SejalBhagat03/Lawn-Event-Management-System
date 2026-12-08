const express = require('express');
const router = express.Router();
const { getEquipment, createEquipment, updateEquipment, deleteEquipment } = require('../controllers/equipmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, authorizeRoles('Admin', 'SuperAdmin'), getEquipment)
    .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createEquipment);

router.route('/:id')
    .put(protect, authorizeRoles('Admin', 'SuperAdmin'), updateEquipment)
    .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deleteEquipment);

module.exports = router;