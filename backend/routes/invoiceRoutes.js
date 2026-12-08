// routes/invoiceRoutes.js
const express = require('express');
const router = express.Router();
const {
  getInvoices,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceById,
} = require('../controllers/invoiceController');
const { protect, protectOrPdfSecret } = require('../middleware/authMiddleware');
const { cacheData } = require('../middleware/redisMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const requireAdminOrPdfSecret = (req, res, next) => {
  if (req.isPdfRequest) return next();
  return authorizeRoles('Admin', 'SuperAdmin')(req, res, next);
};

router.route('/')
  .get(protect, authorizeRoles('Admin', 'SuperAdmin'), getInvoices)
  .post(protect, authorizeRoles('Admin', 'SuperAdmin'), createInvoice);

router.route('/:id')
  .get(protectOrPdfSecret, requireAdminOrPdfSecret, getInvoiceById)
  .put(protect, authorizeRoles('Admin', 'SuperAdmin'), updateInvoice)
  .delete(protect, authorizeRoles('Admin', 'SuperAdmin'), deleteInvoice);

router.post('/:id/share', protect, authorizeRoles('Admin', 'SuperAdmin'), require('../controllers/invoiceController').sendInvoice);

module.exports = router;
