// controllers/trashController.js
const mongoose = require('mongoose');
const Booking  = require('../models/Booking');
const Invoice  = require('../models/invoiceModel');
const Client   = require('../models/clientModel');
const Trash    = require('../models/trashModel');
const { clearCache } = require('../middleware/redisMiddleware');
const logger   = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/trash  - fetch all trashed records from all collections
// ─────────────────────────────────────────────────────────────────────────────
const getTrash = async (req, res, next) => {
  try {
    const [bookingsDocs, clientsDocs, invoicesDocs] = await Promise.all([
      Booking.find({ isDeleted: true }).lean(),
      Client.find({ isDeleted: true }).lean(),
      Invoice.find({ isDeleted: true }).lean(),
    ]);

    // Unified helper for phone matching
    const getCleanPhone = (p) => {
      const cleaned = String(p || '').replace(/\D/g, '');
      return cleaned.length >= 10 ? cleaned.slice(-10) : cleaned;
    };

    const groups = new Map();

    // Helper to get or create a group
    const getGroup = (item, type) => {
      const phone = getCleanPhone(item.phone || item.custPhone || '');
      const name = (item.name || item.client || item.custName || 'Unknown').trim();
      
      // Use phone as primary key, fallback to name for grouping
      const key = phone || `name:${name.toLowerCase()}`;
      
      if (!groups.has(key)) {
        groups.set(key, {
          _id: item._id, // placeholder, will use primary item's ID
          key,
          phone,
          name,
          deletedAt: item.deletedAt,
          primaryType: type,
          client: null,
          bookings: [],
          invoices: [],
          items: [] // flat list for UI if needed
        });
      }
      return groups.get(key);
    };

    // 1. Process Clients first (high priority for primary status)
    clientsDocs.forEach(c => {
      const g = getGroup(c, 'client');
      g.client = c;
      if (new Date(c.deletedAt) > new Date(g.deletedAt)) g.deletedAt = c.deletedAt;
    });

    // 2. Process Bookings
    bookingsDocs.forEach(b => {
      const g = getGroup(b, 'booking');
      g.bookings.push(b);
      // If client exists in group, it's already primary. If not, and this is first booking, it becomes primary.
      if (g.primaryType !== 'client' && g.bookings.length === 1) {
        g.primaryType = 'booking';
        g._id = b._id;
      }
      if (new Date(b.deletedAt) > new Date(g.deletedAt)) g.deletedAt = b.deletedAt;
    });

    // 3. Process Invoices
    invoicesDocs.forEach(i => {
      const g = getGroup(i, 'invoice');
      g.invoices.push(i);
      if (!g.primaryType || (g.primaryType === 'invoice' && g.invoices.length === 1)) {
        if (!g.client && g.bookings.length === 0) {
           g.primaryType = 'invoice';
           g._id = i._id;
        }
      }
      if (new Date(i.deletedAt) > new Date(g.deletedAt)) g.deletedAt = i.deletedAt;
    });

    // Final mapping for frontend compatibility
    const allTrash = Array.from(groups.values()).map(g => {
      // Pick a representative "data" object for the header
      const primaryData = g.client || g.bookings[0] || g.invoices[0];
      
      return {
        _id: g._id || primaryData._id,
        type: g.primaryType,
        isGroup: true,
        data: primaryData,
        deletedAt: g.deletedAt,
        relationships: {
          client: g.client,
          bookings: g.bookings,
          invoices: g.invoices,
          counts: {
            bookings: g.bookings.length,
            invoices: g.invoices.length
          }
        }
      };
    }).sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));

    res.status(200).json(allTrash);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/trash/restore/:id  - restore record by flipping isDeleted flag
// ─────────────────────────────────────────────────────────────────────────────
const restoreTrash = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    let restoredDoc = null;
    let type = '';

    // Helper for matching
    const getCleanPhone = (p) => String(p || '').replace(/\D/g, '').slice(-10);

    // 1. Try restoring a Booking
    const booking = await Booking.findById(id).session(session);
    if (booking && booking.isDeleted) {
      booking.isDeleted = false;
      booking.deletedAt = null;
      await booking.save({ session });
      restoredDoc = booking;
      type = 'booking';

      const phoneSuffix = getCleanPhone(booking.phone);
      if (phoneSuffix) {
        // Restore related invoices for THIS specific booking or same phone
        await Invoice.updateMany(
          { custPhone: { $regex: new RegExp(`${phoneSuffix}$`) }, isDeleted: true },
          { $set: { isDeleted: false, deletedAt: null } },
          { session }
        );
        // Ensure the client profile is also active
        await Client.updateMany(
          { phone: { $regex: new RegExp(`${phoneSuffix}$`) }, isDeleted: true },
          { $set: { isDeleted: false, deletedAt: null } },
          { session }
        );
      }
    } 
    
    // 2. Try restoring a Client
    if (!restoredDoc) {
      const client = await Client.findById(id).session(session);
      if (client && client.isDeleted) {
        client.isDeleted = false;
        client.deletedAt = null;
        await client.save({ session });
        restoredDoc = client;
        type = 'client';

        const phoneSuffix = getCleanPhone(client.phone);
        if (phoneSuffix) {
          // CASCADE RESTORE: Bring back all their bookings and invoices too!
          await Promise.all([
            Booking.updateMany(
              { phone: { $regex: new RegExp(`${phoneSuffix}$`) }, isDeleted: true },
              { $set: { isDeleted: false, deletedAt: null } },
              { session }
            ),
            Invoice.updateMany(
              { custPhone: { $regex: new RegExp(`${phoneSuffix}$`) }, isDeleted: true },
              { $set: { isDeleted: false, deletedAt: null } },
              { session }
            )
          ]);
        }
      }
    }

    // 3. Try restoring an Invoice
    if (!restoredDoc) {
      const invoice = await Invoice.findById(id).session(session);
      if (invoice && invoice.isDeleted) {
        invoice.isDeleted = false;
        invoice.deletedAt = null;
        await invoice.save({ session });
        restoredDoc = invoice;
        type = 'invoice';

        const phoneSuffix = getCleanPhone(invoice.custPhone);
        if (phoneSuffix) {
          // Restore the client profile if it was deleted
          await Client.updateMany(
            { phone: { $regex: new RegExp(`${phoneSuffix}$`) }, isDeleted: true },
            { $set: { isDeleted: false, deletedAt: null } },
            { session }
          );
        }
      }
    }

    if (!restoredDoc) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'Record not found in Recycle Bin.' });
    }

    await session.commitTransaction();
    session.endSession();

    await clearCache('db:dashboard');
    await clearCache('db:invoices');
    await clearCache('db:clients');
    await clearCache('db:bookings');

    const io = req.app.get('socketio');
    if (io) io.emit('dataUpdated');

    logger.log(`[Trash] Restored ${type} ${id} (Cascading)`);
    res.status(200).json({ message: `Restored ${type} and all related records successfully.`, type });
  } catch (err) {
    try { await session.abortTransaction(); } catch (_) {}
    try { session.endSession(); } catch (_) {}
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/trash/delete/:id  - permanently remove from DB
// ─────────────────────────────────────────────────────────────────────────────
const permanentDelete = async (req, res, next) => {
  try {
    const { id } = req.params;
    let deleted = false;

    if (await Booking.findByIdAndDelete(id)) deleted = true;
    if (!deleted && await Client.findByIdAndDelete(id)) deleted = true;
    if (!deleted && await Invoice.findByIdAndDelete(id)) deleted = true;
    if (!deleted && await Trash.findByIdAndDelete(id)) deleted = true;

    if (!deleted) {
      return res.status(404).json({ message: 'Record not found.' });
    }

    await clearCache('db:dashboard');
    const io = req.app.get('socketio');
    if (io) io.emit('dataUpdated');

    logger.log(`[Trash] Permanently deleted ${id}`);
    res.status(200).json({ message: 'Permanently deleted.', id });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/trash/empty  - permanently clear all soft-deleted records
// ─────────────────────────────────────────────────────────────────────────────
const emptyTrash = async (req, res, next) => {
  try {
    const [b, c, i, t] = await Promise.all([
      Booking.deleteMany({ isDeleted: true }),
      Client.deleteMany({ isDeleted: true }),
      Invoice.deleteMany({ isDeleted: true }),
      Trash.deleteMany({}),
    ]);

    const total = (b.deletedCount || 0) + (c.deletedCount || 0) + (i.deletedCount || 0) + (t.deletedCount || 0);
    
    await clearCache('db:dashboard');
    const io = req.app.get('socketio');
    if (io) io.emit('dataUpdated');

    logger.log(`[Trash] Emptied bin. Removed ${total} records.`);
    res.status(200).json({ message: 'Recycle bin emptied successfully.', count: total });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTrash, restoreTrash, permanentDelete, emptyTrash };