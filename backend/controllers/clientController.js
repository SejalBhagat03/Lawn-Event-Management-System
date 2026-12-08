const Client = require('../models/clientModel');
const Booking = require('../models/Booking'); // ← NEW: Import Booking model
const Invoice = require('../models/invoiceModel'); // ← NEW: Import Invoice model
const { clearCache } = require('../middleware/redisMiddleware');
const { reconcileClientStats } = require('./bookingController'); // ← NEW: Import reconciliation helper

const getClients = async (req, res, next) => {
  try {
    const clients = await Client.find({ isDeleted: { $ne: true } }).lean();
    return sendEnhancedClients(clients, res);
  } catch (error) {
    next(error);
  }
};

// Helper to add membership tiers and send response
const sendEnhancedClients = (clients, res) => {
  const enhancedClients = clients.map(client => {
    let tier = 'silver';
    let tierColor = '#94a3b8';
    
    const jobs = client.jobs || 0;
    const totalAmount = client.totalamount || 0;

    if (jobs >= 5 || totalAmount >= 150000) {
      tier = 'diamond';
      tierColor = 'linear-gradient(135deg, #b9f2ff 0%, #ffffff 50%, #b9f2ff 100%)';
    } else if (jobs >= 3 || totalAmount >= 75000) {
      tier = 'gold';
      tierColor = 'linear-gradient(135deg, #FFD700 0%, #FFFACD 50%, #FFD700 100%)';
    }
    
    return { ...client, membership: { tier, color: tierColor } };
  });

  res.status(200).json(enhancedClients);
};

const getClientBookings = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });
    
    // Search by name, email, or phone for maximum accuracy
    const bookings = await Booking.find({
      $or: [
        { email: client.email },
        { phone: client.phone },
        { client: client.name }
      ],
      isDeleted: { $ne: true }
    }).sort({ start: -1 }).lean();

    res.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
};

const createClient = async (req, res, next) => {
  try {
    const client = await Client.create(req.body);
    await clearCache('db:clients');
    res.status(201).json(client);
  } catch (error) {
    next(error);
  }
};

const updateClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await clearCache('db:clients');
    res.status(200).json(client);
  } catch (error) {
    next(error);
  }
};

const deleteClient = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // 1. Find the target client
    const targetClient = await Client.findById(id);
    if (!targetClient) return res.status(404).json({ message: 'Client not found' });

    const now = new Date();

    // 2. Prepare Smart Phone Match (last 10 digits)
    // This allows matches between "+91 7720051264" and "7720051264"
    const phoneDigits = targetClient.phone?.replace(/\D/g, '') || '';
    const last10Digits = phoneDigits.length >= 10 ? phoneDigits.slice(-10) : phoneDigits;
    
    // Create a regex to match the end of the phone string
    const phoneRegex = last10Digits ? new RegExp(`${last10Digits}$`) : null;

    // 3. Mark the primary Client as deleted
    targetClient.isDeleted = true;
    targetClient.deletedAt = now;
    await targetClient.save();

    // 4. Batch delete DUPLICATE clients with the same phone (Smart Match)
    if (phoneRegex) {
      await Client.updateMany(
        { 
          _id: { $ne: id },
          phone: { $regex: phoneRegex },
          isDeleted: { $ne: true }
        },
        { $set: { isDeleted: true, deletedAt: now } }
      );
    }

    // 5. Batch delete all associated Bookings (Smart Match + Email + Name)
    const bookingQuery = { 
      isDeleted: { $ne: true },
      $or: [
        { client: targetClient.name }
      ]
    };
    
    if (targetClient.email) bookingQuery.$or.push({ email: targetClient.email });
    if (phoneRegex) bookingQuery.$or.push({ phone: { $regex: phoneRegex } });

    await Booking.updateMany(
      bookingQuery,
      {
        $set: {
          isDeleted: true,
          deletedAt: now
        }
      }
    );
    
    // 6. Batch delete all associated Invoices (Smart Match)
    const invoiceQuery = {
      isDeleted: { $ne: true },
      $or: [
        { custName: targetClient.name },
        { client: targetClient.name }
      ]
    };
    if (phoneRegex) invoiceQuery.$or.push({ custPhone: { $regex: phoneRegex } });

    await Invoice.updateMany(
      invoiceQuery,
      {
        $set: {
          isDeleted: true,
          deletedAt: now
        }
      }
    );

    // 7. Invalidate caches
    await clearCache('db:clients');
    await clearCache('db:bookings');
    await clearCache('db:invoices');
    await clearCache('db:dashboard');

    res.status(200).json({ id, message: 'Client records, associated bookings, and invoices moved to Recycle Bin' });
  } catch (error) {
    next(error);
  }
};

const checkPhone = async (req, res, next) => {
  try {
    const { phone } = req.params;
    if (!phone) return res.status(200).json(null);

    const phoneDigits = phone.replace(/\D/g, '');
    const last10 = phoneDigits.length >= 10 ? phoneDigits.slice(-10) : phoneDigits;
    
    if (!last10) return res.status(200).json(null);

    const client = await Client.findOne({ 
      phone: { $regex: new RegExp(`${last10}$`) } 
    }).lean();

    res.status(200).json(client);
  } catch (error) {
    next(error);
  }
};

const getClientInsights = async (req, res, next) => {
  try {
    const { phone } = req.params;
    if (!phone) return res.status(400).json({ message: 'Phone is required' });

    const phoneDigits = phone.replace(/\D/g, '');
    const last10 = phoneDigits.length >= 10 ? phoneDigits.slice(-10) : phoneDigits;
    
    const client = await Client.findOne({ 
      phone: { $regex: new RegExp(`${last10}$`) } 
    }).lean();

    if (!client) return res.status(404).json({ message: 'Client not found' });

    const bookings = await Booking.find({
      $or: [
        { phone: { $regex: new RegExp(`${last10}$`) } },
        { client: client.name }
      ],
      isDeleted: { $ne: true }
    }).sort({ createdAt: -1 }).lean();

    const totalPaid = bookings.reduce((sum, b) => sum + (parseFloat(b.paidAmount) || 0), 0);
    const lastBooking = bookings[0] || null;
    
    // Determine membership tier
    let tier = 'Silver';
    let tierColor = '#94a3b8';
    if (bookings.length >= 5 || totalPaid >= 500000) {
      tier = 'Diamond';
      tierColor = '#b9f2ff';
    } else if (bookings.length >= 3 || totalPaid >= 200000) {
      tier = 'Gold';
      tierColor = '#FFD700';
    }

    res.status(200).json({
      client,
      stats: {
        totalBookings: bookings.length,
        totalSpent: totalPaid,
        lastBookingDate: lastBooking ? lastBooking.date : 'N/A',
        tier,
        tierColor,
        isVIP: totalPaid >= 500000
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getClients, createClient, updateClient, deleteClient, getClientBookings, checkPhone, getClientInsights };