const Booking = require('../models/Booking');
const Invoice = require('../models/invoiceModel');
const Package = require('../models/packageModel');

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalBookings, confirmedBookings, pendingBookings, invoices, packages] = await Promise.all([
      Booking.countDocuments({ isDeleted: { $ne: true } }),
      Booking.countDocuments({ status: 'confirmed', isDeleted: { $ne: true } }),
      Booking.countDocuments({ status: 'pending', isDeleted: { $ne: true } }),
      Invoice.find({ isDeleted: { $ne: true } }).lean(),
      Package.countDocuments()
    ]);

    const totalRevenue = invoices.reduce((acc, curr) => {
      const numericAmount = parseFloat(curr.amount?.toString().replace(/[^0-9.-]+/g, '') || 0);
      return acc + (isNaN(numericAmount) ? 0 : numericAmount);
    }, 0);

    const unpaidRevenue = invoices
      .filter(inv => inv.status !== 'paid')
      .reduce((acc, curr) => {
        const amount = parseFloat(curr.amount?.toString().replace(/[^0-9.-]+/g, '') || 0);
        return acc + (isNaN(amount) ? 0 : amount);
      }, 0);

    const todayStr = new Date().toISOString().split('T')[0];
    const todayBookingsCount = await Booking.countDocuments({ date: todayStr, isDeleted: { $ne: true } });

    res.status(200).json({
      totalBookings,
      confirmedBookings,
      pendingBookings,
      totalRevenue,
      unpaidRevenue,
      todayBookingsCount,
      packagesCount: packages
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
