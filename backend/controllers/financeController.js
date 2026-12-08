const Booking = require('../models/Booking');
const mongoose = require('mongoose');

// Helper to parse currency strings if needed, though we should use numeric fields
const parseAmount = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  return parseFloat(val.toString().replace(/[^0-9.-]+/g, '')) || 0;
};

const getFinanceStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { isDeleted: { $ne: true } };

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const bookings = await Booking.find(filter).lean();

    let totalRevenue = 0;
    let totalCollected = 0;
    let totalOutstanding = 0;
    let totalGST = 0;
    let pakkaRevenue = 0;
    let kacchaRevenue = 0;

    let projectedRevenue = 0; // Balance due in next 30 days
    let overdueRevenue = 0;   // Balance due from past events

    const monthlyDataMap = {}; 
    const eventTypeMap = {}; 
    const resourceMap = {};   // { 'Big Lawn': 0, 'Pool': 0 }

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    bookings.forEach(b => {
      const amt = parseAmount(b.totalAmount);
      const paid = parseAmount(b.paidAmount);
      const bal = parseAmount(b.balanceAmount);
      const gst = parseAmount(b.gstTotal);

      totalRevenue += amt;
      totalCollected += paid;
      totalOutstanding += bal;
      totalGST += gst;

      // Split Pakka vs Kaccha
      if (gst > 0 || b.pakkaInvoiceId) {
        pakkaRevenue += amt;
      } else {
        kacchaRevenue += amt;
      }

      // Event Type Breakdown
      const et = b.eventType || 'Other';
      eventTypeMap[et] = (eventTypeMap[et] || 0) + amt;

      // Resource Breakdown
      if (b.resources && Array.isArray(b.resources)) {
        b.resources.forEach(resName => {
          resourceMap[resName] = (resourceMap[resName] || 0) + amt;
        });
      }

      // Projection Logic
      if (b.start && bal > 0 && b.status !== 'cancelled') {
        const bStart = new Date(b.start);
        if (bStart > now && bStart <= thirtyDaysFromNow) {
          projectedRevenue += bal;
        } else if (bStart < now) {
          overdueRevenue += bal;
        }
      }

      // Monthly Trend
      if (b.createdAt) {
        const date = new Date(b.createdAt);
        const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        if (!monthlyDataMap[monthYear]) {
          monthlyDataMap[monthYear] = { month: monthYear, revenue: 0, collected: 0, bookings: 0, timestamp: date.getTime() };
        }
        monthlyDataMap[monthYear].revenue += amt;
        monthlyDataMap[monthYear].collected += paid;
        monthlyDataMap[monthYear].bookings += 1;
      }
    });

    // Convert maps to sorted arrays
    const monthlyTrend = Object.values(monthlyDataMap).sort((a, b) => a.timestamp - b.timestamp);
    const eventTypeData = Object.entries(eventTypeMap).map(([name, value]) => ({ name, value }));
    const resourceData = Object.entries(resourceMap).map(([name, value]) => ({ name, value }));

    res.status(200).json({
      summary: {
        totalRevenue,
        totalCollected,
        totalOutstanding,
        totalGST,
        pakkaRevenue,
        kacchaRevenue,
        projectedRevenue,
        overdueRevenue
      },
      monthlyTrend,
      eventTypeData,
      resourceData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFinanceStats };
