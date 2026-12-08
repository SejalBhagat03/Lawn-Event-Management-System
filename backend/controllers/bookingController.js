// controllers/bookingController.js
// CHANGED: deleteBooking now cascades to Trash before removing source records.
// Everything else is identical to the original file.

const mongoose  = require('mongoose');
const Booking   = require('../models/Booking');
const User      = require('../models/userModel');
const Invoice   = require('../models/invoiceModel');
const Client    = require('../models/clientModel');
const Trash     = require('../models/trashModel');        // ← NEW
const BlockedDay = require('../models/BlockedDay');
const { clearCache } = require('../middleware/redisMiddleware');
const { sendBookingEmail, sendInvoiceEmails } = require('../utils/emailService');
const logger    = require('../utils/logger');
const { getSettings } = require('../utils/settingsCache');
const { calculateSplitInvoices } = require('../services/billingEngine');
const { sendPushToAdmins } = require('./notificationController');

const resolveAssignedStaff = async (ids) => {
  if (ids === undefined) return [];
  if (!Array.isArray(ids)) return null;

  const uniqueIds = [...new Set(ids.map(id =>
    id && typeof id === 'object' && id._id ? String(id._id) : String(id)
  ))];
  if (uniqueIds.some(id => !mongoose.Types.ObjectId.isValid(id))) return null;
  const staffCount = await User.countDocuments({ _id: { $in: uniqueIds }, role: 'Staff' });
  return staffCount === uniqueIds.length ? uniqueIds : null;
};

// ── Resource Resolver ──
const resolveResources = (pkgName, customServices = []) => {
  const res = new Set();
  const name = String(pkgName || '').toLowerCase();
  
  if (name.includes('full property')) {
    ['Big Lawn', 'Mini Lawn', 'Pool', 'Rooms'].forEach(r => res.add(r));
  } else if (name.includes('big lawn')) {
    res.add('Big Lawn');
  } else if (name.includes('mini lawn')) {
    res.add('Mini Lawn');
  } else if (name.includes('pool')) {
    res.add('Pool');
  } else if (name.includes('room')) {
    res.add('Rooms');
  }

  // Also check custom services
  customServices.forEach(s => {
    const sName = String(s.name || '').toLowerCase();
    if (sName.includes('big lawn')) res.add('Big Lawn');
    if (sName.includes('mini lawn')) res.add('Mini Lawn');
    if (sName.includes('pool')) res.add('Pool');
    if (sName.includes('room') || sName.includes('ac room')) res.add('Rooms');
  });

  return Array.from(res);
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /bookings  - protected
// ─────────────────────────────────────────────────────────────────────────────
const getBookings = async (req, res, next) => {
  try {
    const filter = { isDeleted: { $ne: true } };
    if (req.user.role === 'Staff') {
      filter.assignedStaff = req.user._id;
      const bookings = await Booking.find(filter)
        .select('bookingId client phone address pkg etype date eventDateFrom eventDateTo time endTime venue lawns crew notes status assignedStaff')
        .sort({ start: 1, createdAt: -1 })
        .lean();
      return res.status(200).json(bookings);
    }

    if (req.user.role === 'Manager') {
      const bookings = await Booking.find(filter)
        .select('bookingId client email phone address pkg etype date eventDateFrom eventDateTo time endTime venue lawns crew notes status assignedStaff')
        .populate('assignedStaff', 'name email role')
        .sort({ start: 1, createdAt: -1 })
        .lean();
      return res.status(200).json(bookings);
    }

    const bookings = await Booking.find(filter)
      .populate('assignedStaff', 'name email role')
      .lean();
    res.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /bookings  - protected
// ─────────────────────────────────────────────────────────────────────────────
const createBooking = async (req, res, next) => {
  try {
    // logger.log('Creating booking, payload keys:', Object.keys(req.body));

    // ── 1. Required field validation ──────────────────────────────────────────
    const { client, email, pkg } = req.body;
    if (!client || !email || !pkg) {
      logger.info('400 Error: Missing fields', { client, email, pkg });
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: client, email, pkg',
      });
    }

    const assignedStaff = await resolveAssignedStaff(req.body.assignedStaff);
    if (assignedStaff === null) {
      return res.status(400).json({ success: false, message: 'Assigned staff must be valid Staff accounts.' });
    }

    // ── 2. Validate customServices ────────────────────────────────────────────
    const rawCustomServices = req.body.customServices;
    let customServices = [];

    if (rawCustomServices) {
      if (typeof rawCustomServices === 'string') {
        try {
          customServices = JSON.parse(rawCustomServices);
        } catch {
          return res.status(400).json({ success: false, message: 'customServices must be valid JSON.' });
        }
      } else {
        customServices = rawCustomServices;
      }

      if (!Array.isArray(customServices)) {
        return res.status(400).json({ success: false, message: 'customServices must be an array.' });
      }

      for (const svc of customServices) {
        if (!svc.name || typeof svc.name !== 'string') {
          return res.status(400).json({
            success: false,
            message: 'Each item in customServices must have a "name" string.',
          });
        }
      }
    }

    // ── 3. Payment coercion & guard ───────────────────────────────────────────
    const totalAmount   = parseFloat(req.body.totalAmount   || 0);
    const paidAmount    = parseFloat(req.body.paidAmount    || 0);
    const balanceAmount = Math.max(0, totalAmount - paidAmount);

    if (paidAmount < 0) {
      return res.status(400).json({ success: false, message: 'Paid amount cannot be negative.' });
    }
    if (totalAmount > 0 && paidAmount > totalAmount) {
      return res.status(400).json({ success: false, message: 'Paid amount cannot exceed total amount.' });
    }

    // ── 4. Build start / end Date objects ─────────────────────────────────────
    const dateMode = req.body.dateMode || 'single';
    if (dateMode === 'single' && req.body.date) {
      req.body.start = toDateTime(req.body.date, req.body.time);
      req.body.end   = toDateTime(req.body.date, req.body.endTime || req.body.time, !req.body.endTime);
    }

    // ── 5. Admin bypass: conflict/buffer check only (no working-hours restriction) ──
    if (req.body.start && req.body.end) {
      const settings = await getSettings();

      // Blocked day check
      const startOfDay = new Date(
        req.body.start.getFullYear(),
        req.body.start.getMonth(),
        req.body.start.getDate()
      );
      const isBlocked = await BlockedDay.findOne({ date: startOfDay });
      if (isBlocked) {
        logger.info('400 Error: Blocked day conflict', { date: startOfDay, reason: isBlocked.reason });
        return res.status(400).json({
          success: false,
          message: `This date is closed: ${isBlocked.reason}`,
        });
      }

      // Overlap / buffer conflict check
      const bufferMs = (settings.bufferTime || 15) * 60 * 1000;
      const bStart   = new Date(req.body.start.getTime() - bufferMs);
      const bEnd     = new Date(req.body.end.getTime()   + bufferMs);

      const resources = resolveResources(req.body.pkg, customServices);

      const conflict = await Booking.findOne({
        start:  { $lt: bEnd },
        end:    { $gt: bStart },
        status: { $ne: 'cancelled' },
        isDeleted: { $ne: true },
        resources: { $in: resources }
      });
      if (conflict) {
        logger.info('400 Error: Resource conflict', { conflictId: conflict.bookingId, resources });
        return res.status(400).json({
          success: false,
          message: `Slot conflict: ${resources.filter(r => (conflict.resources || []).includes(r)).join(', ')} is already booked.`,
        });
      }
    }
    // ── 6. Document field - safely ignored ────────────────────────────────────
    const aadhaarFileName = req.body.aadhaarFileName || '';
    const aadhaarUrl      = req.body.aadhaarUrl || '';

    // ── 7. Persist the booking ────────────────────────────────────────────────
    const bookingData = {
      bookingId:      `#${Date.now()}`,
      client:         req.body.client,
      phone:          req.body.phone          || '',
      email:          req.body.email,
      pkg:            req.body.pkg,
      etype:          req.body.etype          || '',
      dateMode:       dateMode,
      date:           req.body.date           || '',
      address:        req.body.address        || '',
      eventDateFrom:  req.body.eventDateFrom  || '',
      eventDateTo:    req.body.eventDateTo    || '',
      time:           req.body.time           || '',
      endTime:        req.body.endTime        || '',
      start:          req.body.start          || null,
      end:            req.body.end            || null,
      crew:           req.body.crew           || '',
      assignedStaff,
      amount:         req.body.amount         || '',
      status:         req.body.status         || 'pending',
      venue:          req.body.venue          || '',
      lawns:          req.body.lawns          || [],
      guests:         req.body.guests         || '',
      notes:          req.body.notes          || '',
      resources:      resolveResources(req.body.pkg, customServices),
      aadhaarFileName,
      aadhaarUrl,
      customServices,
      totalAmount:    totalAmount   > 0 ? totalAmount.toString()   : '',
      paidAmount:     paidAmount    > 0 ? paidAmount.toString()    : '',
      balanceAmount:  balanceAmount.toString(),
      bookingBaseAmount: totalAmount, // Track the original base
      discountApplied: parseFloat(req.body.discountApplied || 0),
      gstBaseAmount:   parseFloat(req.body.gstBaseAmount   || 0),
      gstNumber:       req.body.gstNumber       || '',
      paymentMethod:   req.body.paymentMethod   || 'Cash',
      transactionId:   req.body.transactionId   || '',
      chequeNumber:    req.body.chequeNumber    || '',
      payments: []
    };

    if (paidAmount > 0) {
      bookingData.payments.push({
        amount: paidAmount,
        method: req.body.paymentMethod || 'Cash',
        transactionId: req.body.transactionId || '',
        notes: 'Initial Booking Advance',
        date: new Date()
      });
    }

    // ── 7a. Apply 18% GST Logic ──
    const gRate = req.body.manualGstRate ? (parseFloat(req.body.manualGstRate) / 100) : 0.18;
    const gBaseRaw = req.body.gstBaseAmount !== undefined && req.body.gstBaseAmount !== '' ? parseFloat(req.body.gstBaseAmount) : totalAmount;
    const splitData = calculateSplitInvoices(
      totalAmount, 
      gBaseRaw, 
      parseFloat(req.body.discountApplied || 0),
      gRate,
      paidAmount
    );
    
    bookingData.finalPayableAmount = splitData.summary.finalPayableAmount;
    bookingData.kacchaAmount = splitData.summary.baseAfterDiscount;
    bookingData.gstTotal = splitData.summary.gstTotal;
    bookingData.manualGstRate = req.body.manualGstRate || "18";
    
    // ── FIXED: Balance is now based on FINAL PAYABLE (including GST) ──
    bookingData.balanceAmount = splitData.summary.balanceDue.toString();

    const booking = await Booking.create(bookingData);
    // logger.log('Booking created:', booking.bookingId);

    // ── 8. Auto-create dual invoices (STRICT DUAL RULE) ───────────────────────
    try {
      if (req.body.shouldGenerateInvoices && splitData) {
        const Counter = require('../models/counterModel');
        const getNextId = async (type = 'pakka') => {
          const c = await Counter.findOneAndUpdate({ id: 'invoiceId' }, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
          const year = new Date().getFullYear();
          const shortYear = year.toString().slice(-2);
          const nextYear = (year + 1).toString().slice(-2);
          const fy = `${shortYear}-${nextYear}`;
          const prefix = type === 'pakka' ? 'ZOO' : 'ZOO/K';
          return `${prefix}/${fy}/${String(c.seq).padStart(3, '0')}`;
        };

        const getNextGroupId = async () => {
          const c = await Counter.findOneAndUpdate({ id: 'groupId' }, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
          const shortYear = new Date().getFullYear().toString().slice(-2);
          return `UTP-B${shortYear}-${String(c.seq).padStart(3, '0')}`;
        };

        const refGroupId = await getNextGroupId();

        // 1. Create Pakka (GST) - Always created
        const pakkaId = await getNextId('pakka');
        const pakkaStatus = 'unpaid';
        const pakkaInv = await Invoice.create({
          invoiceId: pakkaId,
          invoiceType: 'pakka',
          bookingId: booking._id,
          referenceGroupId: refGroupId,
          client:    booking.client,
          pkg:       booking.pkg,
          lawns:     booking.lawns || [],
          amount:    `₹${splitData.pakka.finalAmount.toLocaleString('en-IN')}`,
          status:    pakkaStatus,
          custName:  booking.client,
          custPhone: booking.phone,
          custGST:   booking.gstNumber,
          issued:    new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          due:       booking.date,
          baseAmount: splitData.pakka.baseAmount,
          cgst: splitData.pakka.cgst,
          sgst: splitData.pakka.sgst,
          gstTotal: splitData.pakka.gstTotal,
          gstRate: splitData.summary.gstRate * 100,
          finalAmount: splitData.pakka.finalAmount,
          totalPaid: 0,
          bookingTotal: splitData.summary.pakkaTotal,
          discount: splitData.summary.discountApplied
        });

        // 2. Create Kaccha (Non-GST) - Always created
        const kacchaId = await getNextId('kaccha');
        const kacchaStatus = 'unpaid';
        const kacchaInv = await Invoice.create({
          invoiceId: kacchaId,
          invoiceType: 'kaccha',
          bookingId: booking._id,
          referenceGroupId: refGroupId,
          client:    booking.client,
          pkg:       booking.pkg,
          lawns:     booking.lawns || [],
          amount:    `₹${splitData.kaccha.finalAmount.toLocaleString('en-IN')}`,
          status:    kacchaStatus,
          custName:  booking.client,
          custPhone: booking.phone,
          custGST:   booking.gstNumber,
          issued:    new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          due:       booking.date,
          baseAmount: splitData.kaccha.baseAmount, // Correctly use Kaccha base
          gstRate: 0,
          finalAmount: splitData.kaccha.finalAmount,
          totalPaid: 0,
          bookingTotal: splitData.summary.kacchaTotal,
          discount: 0
        });

        // Link back to booking
        booking.pakkaInvoiceId = pakkaInv._id;
        booking.kacchaInvoiceId = kacchaInv._id;
        booking.referenceGroupId = refGroupId;
        booking.isInvoiceLocked = true;
        await booking.save();

        // 3. Trigger Invoice Emails (Fully Automated Background Flow)
        (async () => {
          console.log(`[Automation] Starting parallel PDF generation for: ${booking.bookingId}`);
          const { generateInvoicePDF } = require('../services/pdfService');
          
          const tasks = [];
          if (pakkaInv) tasks.push(generateInvoicePDF(pakkaInv._id, 'pakka'));
          if (kacchaInv) tasks.push(generateInvoicePDF(kacchaInv._id, 'kaccha'));

          const results = await Promise.all(tasks);
          
          let pakkaData = results.find(r => r.configType === 'pakka');
          let kacchaData = results.find(r => r.configType === 'kaccha');

          if (pakkaInv && pakkaData) {
              pakkaInv.pdfUrl = pakkaData.url;
              await pakkaInv.save();
          }
          
          if (kacchaInv && kacchaData) {
              kacchaInv.pdfUrl = kacchaData.url;
              await kacchaInv.save();
          }
          
          console.log(`[Automation] Dispatching email with buffers: Pakka(${pakkaData?.buffer?.length || 0}b), Kaccha(${kacchaData?.buffer?.length || 0}b)`);
          await sendInvoiceEmails(
            booking, 
            pakkaInv, 
            kacchaInv, 
            pakkaData?.buffer, 
            kacchaData?.buffer
          );
          
          console.log(`[Automation] SUCCESS: Email sent with Cloudinary links for ${booking.bookingId}`);
        })().catch(e => {
          console.error(`[Automation] Background email flow failed for ${booking.bookingId}`);
          console.error(e);
        });
      }
      

    } catch (invErr) {
      logger.error('Auto-invoice creation failed:', invErr.message);
    }

    // ── 8a. Trigger Push Notification to Admins (Background) ──
    sendPushToAdmins(
      'New Booking Confirmed',
      `Client ${booking.client} booked ${booking.pkg} for ${booking.date}`,
      { 
        bookingId: booking.bookingId,
        type: 'new_booking',
        click_action: '/bookings' 
      }
    ).catch(pushErr => logger.error('Push notification failed:', pushErr.message));

    // ── 9. Smart Client Upsert (Phone-Based Identity) ───────────────────────
    try {
      const bPhoneDigits = String(booking.phone || '').replace(/\D/g, '');
      const last10 = bPhoneDigits.length >= 10 ? bPhoneDigits.slice(-10) : bPhoneDigits;
      
      let clientDoc = null;
      if (last10) {
        // Search all clients (including deleted ones) by phone suffix
        clientDoc = await Client.findOne({ phone: { $regex: new RegExp(`${last10}$`) } });
      }

      const bookingAmt = parseFloat(booking.amount?.replace(/[^0-9.]/g, '') || 0);

      if (!clientDoc) {
        const totalClients = await Client.countDocuments();
        const clientId     = `C${(totalClients + 1).toString().padStart(3, '0')}`;
        await Client.create({
          clientId,
          name:    booking.client,
          email:   booking.email,
          phone:   booking.phone,
          address: booking.address,
          jobs:    1,
          revenue: booking.amount,
          totalamount: bookingAmt,
          since:   new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
          status:  'active',
          aadhaarFileName: booking.aadhaarFileName,
          aadhaarUrl:      booking.aadhaarUrl,
          gstNumber:       booking.gstNumber,
        });
      } else {
        // AUTO-RESTORE if they were previously deleted
        clientDoc.isDeleted   = false;
        clientDoc.deletedAt   = null;
        
        // Keep the ORIGINAL name from the database instead of overwriting it
        // clientDoc.name        = booking.client; // DO NOT OVERWRITE
        
        clientDoc.email       = booking.email;
        if (booking.address) clientDoc.address = booking.address;
        
        // Increment lifetime stats
        clientDoc.jobs        = (clientDoc.jobs || 0) + 1;
        clientDoc.totalamount = (clientDoc.totalamount || 0) + bookingAmt;
        clientDoc.revenue     = `₹${clientDoc.totalamount.toLocaleString('en-IN')}`;
        clientDoc.status      = 'active';

        // Sync Aadhaar info
        if (booking.aadhaarUrl) {
          clientDoc.aadhaarFileName = booking.aadhaarFileName;
          clientDoc.aadhaarUrl      = booking.aadhaarUrl;
        }

        if (booking.gstNumber) {
          clientDoc.gstNumber = booking.gstNumber;
        }
        
        await clientDoc.save();
      }

      // Reconcile stats (Background)
      reconcileClientStats(booking.client, booking.email, booking.phone).catch(e => logger.error('Stats reconcile failed:', e.message));

      // Invalidate caches in parallel (Background)
      Promise.all([
        clearCache('db:clients'),
        clearCache('db:dashboard'),
        clearCache('db:invoices')
      ]).catch(e => logger.error('Cache clear failed:', e.message));
    } catch (clientErr) {
      logger.error('Client upsert failed (non-fatal):', clientErr.message);
    }

    const io = req.app.get('socketio');
    if (io) io.emit('bookingsUpdated');

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /bookings/:id  - protected
// ─────────────────────────────────────────────────────────────────────────────
const updateBooking = async (req, res, next) => {
  try {
    const existing = await Booking.findById(req.params.id).lean();
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (req.user.role === 'Manager') {
      const fields = Object.keys(req.body || {});
      if (fields.length !== 1 || fields[0] !== 'assignedStaff') {
        return res.status(403).json({ success: false, message: 'Managers can only change booking staff assignments.' });
      }

      const assignedStaff = await resolveAssignedStaff(req.body.assignedStaff);
      if (assignedStaff === null) {
        return res.status(400).json({ success: false, message: 'Assigned staff must be valid Staff accounts.' });
      }

      const booking = await Booking.findByIdAndUpdate(
        req.params.id,
        { $set: { assignedStaff } },
        { new: true }
      )
        .select('bookingId client email phone address pkg etype date eventDateFrom eventDateTo time endTime venue lawns crew notes status assignedStaff')
        .populate('assignedStaff', 'name email role')
        .lean();

      const io = req.app.get('socketio');
      if (io) io.emit('bookingsUpdated');
      return res.status(200).json(booking);
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'assignedStaff')) {
      const assignedStaff = await resolveAssignedStaff(req.body.assignedStaff);
      if (assignedStaff === null) {
        return res.status(400).json({ success: false, message: 'Assigned staff must be valid Staff accounts.' });
      }
      req.body.assignedStaff = assignedStaff;
    }

    // Admin lock removed per user request for unrestricted editing.

    const dateMode = req.body.dateMode || existing.dateMode || 'single';
    if (dateMode === 'single' && (req.body.date || req.body.time || req.body.endTime)) {
      const d = req.body.date    || existing.date;
      const s = req.body.time    || existing.time;
      const e = req.body.endTime || existing.endTime;
      req.body.start = toDateTime(d, s);
      req.body.end   = toDateTime(d, e || s, !e);
    }

    const total = parseFloat(req.body.totalAmount ?? existing.totalAmount ?? 0);
    const paid  = parseFloat(req.body.paidAmount  ?? existing.paidAmount  ?? 0);

    if (req.body.totalAmount !== undefined || req.body.paidAmount !== undefined) {
      if (total > 0 && paid > total) {
        return res.status(400).json({ success: false, message: 'Paid amount cannot exceed total amount.' });
      }
      req.body.balanceAmount = Math.max(0, total - paid).toString();

      // ── RECONCILIATION: Sync installments array ──
      // If we are setting a paid amount but the payments array is empty,
      // we must add an installment record so it shows up in the UI.
      const currentPayments = req.body.payments || existing.payments || [];
      const sumOfPayments = currentPayments.reduce((acc, p) => acc + (parseFloat(p.amount) || 0), 0);
      
      if (paid > sumOfPayments + 0.1) {
        const diff = paid - sumOfPayments;
        const reconciliationPayment = {
          amount: diff,
          method: req.body.paymentMethod || existing.paymentMethod || 'Cash',
          transactionId: req.body.transactionId || existing.transactionId || '',
          notes: 'Initial/Adjusted Payment',
          date: new Date()
        };
        
        if (req.body.payments) {
          req.body.payments.push(reconciliationPayment);
        } else {
          // If we're not updating the whole array, we use $push in the final update
          // or just update the object here if we're doing a full doc update.
          // Since we're using findByIdAndUpdate(id, req.body), we'll add it to req.body.
          req.body.payments = [...currentPayments, reconciliationPayment];
        }
      }
    }

    // Recalculate billing if amounts changed
    const gRate = (req.body.manualGstRate || existing.manualGstRate) ? (parseFloat(req.body.manualGstRate || existing.manualGstRate) / 100) : 0.18;
    
    if (req.body.totalAmount !== undefined || req.body.gstBaseAmount !== undefined || req.body.discountApplied !== undefined || req.body.manualGstRate !== undefined) {
      const gBase = parseFloat(req.body.gstBaseAmount ?? existing.gstBaseAmount ?? 0);
      const disc  = parseFloat(req.body.discountApplied ?? existing.discountApplied ?? 0);
      const split = calculateSplitInvoices(total, gBase, disc, gRate, paid);
      
      req.body.finalPayableAmount = split.summary.finalPayableAmount;
      req.body.kacchaAmount = split.summary.baseAfterDiscount;
      req.body.gstTotal = split.summary.gstTotal;
      req.body.bookingBaseAmount = total;
      
      // ── FIXED: Recalculate balance using FINAL PAYABLE (including GST) ──
      req.body.balanceAmount = split.summary.balanceDue.toString();
    }

    if (req.body.pkg || req.body.customServices) {
      req.body.resources = resolveResources(req.body.pkg || existing.pkg, req.body.customServices || existing.customServices);
    }

    // Conflict check on update
    if (req.body.start && req.body.end) {
      const resources = req.body.resources || existing.resources || [];
      const bufferMs = 15 * 60 * 1000;
      const bStart = new Date(req.body.start.getTime() - bufferMs);
      const bEnd = new Date(req.body.end.getTime() + bufferMs);

      const conflict = await Booking.findOne({
        _id: { $ne: req.params.id },
        start: { $lt: bEnd },
        end: { $gt: bStart },
        status: { $ne: 'cancelled' },
        isDeleted: { $ne: true },
        resources: { $in: resources }
      });

      if (conflict) {
        return res.status(400).json({
          success: false,
          message: `Slot conflict: ${resources.filter(r => (conflict.resources || []).includes(r)).join(', ')} is already booked.`
        });
      }
    }

    // Capture audit trail if price changed
    const auditTrail = existing.auditTrail || [];
    if (req.body.totalAmount !== undefined && parseFloat(req.body.totalAmount) !== parseFloat(existing.totalAmount)) {
      auditTrail.push({
        field: 'totalAmount',
        oldVal: existing.totalAmount,
        newVal: req.body.totalAmount,
        reason: req.body.priceChangeReason || 'Manual adjustment',
        timestamp: new Date()
      });
      req.body.auditTrail = auditTrail;
    }
    
    // ── Bidirectional Sync: Update linked invoices if financial/client data changed ──
    const billingChanged = req.body.totalAmount !== undefined || req.body.gstBaseAmount !== undefined || req.body.discountApplied !== undefined || req.body.manualGstRate !== undefined;
    const clientChanged = req.body.client !== undefined || req.body.phone !== undefined;

    if (billingChanged || clientChanged) {
      const gBase = parseFloat(req.body.gstBaseAmount ?? existing.gstBaseAmount ?? 0);
      const disc  = parseFloat(req.body.discountApplied ?? existing.discountApplied ?? 0);
      const split = calculateSplitInvoices(total, gBase, disc, gRate, paid);

      if (existing.pakkaInvoiceId) {
        await Invoice.findByIdAndUpdate(existing.pakkaInvoiceId, {
          client:    req.body.client || existing.client,
          custName:  req.body.client || existing.client,
          custPhone: req.body.phone  || existing.phone,
          amount:    `₹${split.pakka.finalAmount.toLocaleString('en-IN')}`,
          baseAmount: split.pakka.baseAmount,
          cgst: split.pakka.cgst,
          sgst: split.pakka.sgst,
          gstTotal: split.pakka.gstTotal,
          finalAmount: split.pakka.finalAmount,
          totalPaid: 0,
          bookingTotal: split.summary.pakkaTotal,
        });
      }

      if (existing.kacchaInvoiceId) {
        await Invoice.findByIdAndUpdate(existing.kacchaInvoiceId, {
          client:    req.body.client || existing.client,
          custName:  req.body.client || existing.client,
          custPhone: req.body.phone  || existing.phone,
          amount:    `₹${split.kaccha.finalAmount.toLocaleString('en-IN')}`,
          baseAmount: split.kaccha.baseAmount,
          discount: 0,
          finalAmount: split.kaccha.finalAmount,
          totalPaid: 0,
          bookingTotal: split.summary.kacchaTotal,
        });
      }
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignedStaff', 'name email role');

    // ── 🔒 Status Change: Auto-Generate Invoices & Email ──
    if (req.body.status === 'confirmed' && existing.status !== 'confirmed') {
      try {
        const { generateInvoicePDF } = require('../services/pdfService');
        const pakkaInv = await Invoice.findById(booking.pakkaInvoiceId);
        const kacchaInv = await Invoice.findById(booking.kacchaInvoiceId);

        let pakkaData = null;
        let kacchaData = null;

        if (pakkaInv) {
          pakkaData = await generateInvoicePDF(booking._id, 'pakka');
          pakkaInv.pdfUrl = pakkaData.url;
          await pakkaInv.save();
        }

        if (kacchaInv) {
          kacchaData = await generateInvoicePDF(booking._id, 'kaccha');
          kacchaInv.pdfUrl = kacchaData.url;
          await kacchaInv.save();
        }

        await sendInvoiceEmails(
          booking, 
          pakkaInv, 
          kacchaInv, 
          pakkaData?.buffer, 
          kacchaData?.buffer
        );
        console.log(`[Automation] Auto-Invoice email sent for ${booking.bookingId} after confirmation.`);
      } catch (emailErr) {
        logger.error('[Email] Failed to auto-send invoices on confirmation:', emailErr.message);
      }
    }

    await clearCache('db:dashboard');

    const io = req.app.get('socketio');
    if (io) io.emit('bookingsUpdated');

    // Reconcile client stats after update
    await reconcileClientStats(booking.client, booking.email, booking.phone);

    res.status(200).json(booking);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /bookings/:id  - protected
// ── Cascade delete with backup: moves booking + related data into Trash ──────
// Uses a MongoDB session/transaction for atomicity.
// If the Trash.create() fails, the booking is NOT deleted.
// ─────────────────────────────────────────────────────────────────────────────
const deleteBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Fetch the booking to be deleted
    const booking = await Booking.findById(req.params.id).session(session).lean();
    if (!booking) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // 2. Collect related client - matched by name (same logic as createBooking)
    const clientNameRegex = new RegExp(
      `^${booking.client.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      'i'
    );
    const relatedClient = await Client.findOne({ name: clientNameRegex }).session(session).lean();

    // 3. Collect related invoices - matched SPECIFICALLY by bookingId suffix
    //    We NO LONGER match by client name here to avoid deleting other bookings' invoices.
    const bookingIdSuffix = booking.bookingId?.replace('#', '') || '';
    const relatedInvoices = await Invoice.find({
      invoiceId: { $regex: bookingIdSuffix, $options: 'i' }
    }).session(session).lean();

    // 4. Create Trash document FIRST - if this fails, transaction aborts and
    //    nothing is deleted from the source collections.
    await Trash.create(
      [
        {
          originalCollection: 'Booking',
          originalId:         booking._id,
          data:               booking,
          relatedData: {
            client:   relatedClient  || null,
            invoices: relatedInvoices || [],
          },
          deletedAt: new Date(),
        },
      ],
      { session }
    );

    const now = new Date();

    // 5. Soft-delete instead of hard-delete
    await Booking.findByIdAndUpdate(req.params.id, { $set: { isDeleted: true, deletedAt: now } }, { session });

    // 6. Cascading soft-delete for invoices
    if (relatedInvoices.length) {
      await Invoice.updateMany(
        { _id: { $in: relatedInvoices.map(i => i._id) } },
        { $set: { isDeleted: true, deletedAt: now } },
        { session }
      );
    }

    // 7. Update client stats (reduce job count and revenue) instead of deleting client
    if (relatedClient) {
      // Reconcile client stats after deletion
      await reconcileClientStats(booking.client, booking.email, booking.phone);
    }

    // 8. Commit everything atomically
    await session.commitTransaction();
    session.endSession();

    // 9. Bust caches
    await clearCache('db:dashboard');
    await clearCache('db:invoices');
    await clearCache('db:clients');

    const io = req.app.get('socketio');
    if (io) io.emit('bookingsUpdated');

    // logger.log(`[Booking] Soft-deleted ${booking.bookingId} and updated related data`);

    res.status(200).json({
      success: true,
      id: req.params.id,
      message: 'Booking moved to Recycle Bin.',
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /bookings/check-availability  - admin-protected
// ─────────────────────────────────────────────────────────────────────────────
const checkAvailability = async (req, res, next) => {
  try {
    const { date, startTime, endTime, pkg, customServices: csRaw } = req.query;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({ message: 'date, startTime, and endTime are required.' });
    }

    let customServices = [];
    if (csRaw) {
      try { customServices = JSON.parse(csRaw); } catch (e) {}
    }

    const resources = resolveResources(pkg, customServices);
    if (resources.length === 0) return res.status(200).json({ available: true, message: 'No specific resources restricted.' });

    const start = toDateTime(date, startTime);
    const end   = toDateTime(date, endTime || startTime, !endTime);
    const settings = await getSettings();
    const bufferMs = (settings.bufferTime || 15) * 60 * 1000;
    const bStart = new Date(start.getTime() - bufferMs);
    const bEnd = new Date(end.getTime() + bufferMs);

    const conflict = await Booking.findOne({
      start:  { $lt: bEnd },
      end:    { $gt: bStart },
      status: { $ne: 'cancelled' },
      isDeleted: { $ne: true },
      resources: { $in: resources }
    });

    if (conflict) {
      return res.status(200).json({ 
        available: false, 
        message: `${resources.filter(r => (conflict.resources || []).includes(r)).join(', ')} is already booked by ${conflict.client} (${conflict.bookingId}).` 
      });
    }

    return res.status(200).json({ available: true });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (unchanged from original)
// ─────────────────────────────────────────────────────────────────────────────

const toDateTime = (dateStr, timeStr, isEnd = false) => {
  if (!dateStr) return null;
  let y, m, d;

  if (dateStr.includes(',')) {
    const monthsMap = { Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12 };
    const p = dateStr.replace(',', '').split(' ');
    y = parseInt(p[2]);
    m = monthsMap[p[0]];
    d = parseInt(p[1]);
  } else {
    [y, m, d] = dateStr.split('-').map(Number);
  }

  if (timeStr === 'Full Day (24 hrs)') {
    return isEnd
      ? new Date(y, m - 1, d, 23, 59, 59, 999)
      : new Date(y, m - 1, d, 0, 0, 0, 0);
  }

  let hours = 0, minutes = 0;
  if (timeStr) {
    try {
      const parts = timeStr.split(' ');
      if (parts.length >= 2) {
        let [h, min] = parts[0].split(':').map(Number);
        const period = parts[1];
        if (period === 'PM' && h !== 12) h += 12;
        if (period === 'AM' && h === 12) h = 0;
        hours   = h;
        minutes = min || 0;
      }
    } catch (e) {
      logger.warn(`Could not parse time: ${timeStr}`);
    }
  }

  const date = new Date(y, m - 1, d, hours, minutes, 0, 0);
  if (isEnd && !timeStr) date.setHours(date.getHours() + 2);
  return date;
};

const parseTime = (timeStr, isEnd = false) => {
  if (!timeStr || timeStr === 'Full Day (24 hrs)') return isEnd ? 23.99 : 0;
  try {
    const [time, period] = timeStr.split(' ');
    let [h, min] = time.split(':').map(Number);
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return h + (min || 0) / 60;
  } catch {
    return isEnd ? 23.99 : 0;
  }
};

const buildLocalTime = (date, hhmm) => {
  const [h, min] = hhmm.split(':').map(Number);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, min, 0, 0);
};

// validateSlot kept for use by checkAvailability or future use
const validateSlot = async (start, end, cfg) => {
  const settings = cfg || (await getSettings());
  const now = new Date();

  // Whitelist: all time constraints (start >= end, duration, working hours) removed to allow any interval as requested

  const dateISO = start.toISOString().slice(0, 10);
  if ((settings.blockedDatesISO || []).includes(dateISO)) {
    return { available: false, message: 'This date is blocked by the administrator.' };
  }

  const startOfDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const isBlocked  = await BlockedDay.findOne({ date: startOfDay });
  if (isBlocked) {
    return { available: false, message: `This date is closed: ${isBlocked.reason}` };
  }

  return { available: true };
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /bookings/:id/payments - Add an installment
// ─────────────────────────────────────────────────────────────────────────────
const addPayment = async (req, res, next) => {
  try {
    const { amount, method, transactionId, notes, date } = req.body;
    const booking = await Booking.findById(req.params.id);

    // ── DATA INTEGRITY RECONCILIATION ──
    // If there's a discrepancy between stored paidAmount and the sum of installments, 
    // we recover the difference as a 'Legacy/Initial Payment' record.
    const sumOfInstallments = booking.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const storedPaidAmount = parseFloat(booking.paidAmount || 0);

    if (storedPaidAmount > sumOfInstallments + 0.1) {
      const diff = storedPaidAmount - sumOfInstallments;
      booking.payments.unshift({
        amount: diff,
        method: booking.paymentMethod || 'Cash',
        transactionId: booking.transactionId || '',
        notes: 'Initial Payment Reconciliation',
        date: booking.createdAt || new Date()
      });
      // Continue with the new payment logic using the fixed history
    }

    // 1. Add new payment record
    const amountNum = Number(amount);
    const totalPaidBefore = booking.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const finalPayable = booking.finalPayableAmount || 0;
    
    if (totalPaidBefore + amountNum > finalPayable + 0.01) { // Allow tiny margin for rounding
      return res.status(400).json({ 
        message: `Payment exceeds total balance. Remaining: ₹${(finalPayable - totalPaidBefore).toLocaleString('en-IN')}` 
      });
    }

    const newPayment = {
      amount: amountNum,
      method: method || 'Cash',
      transactionId: transactionId || '',
      notes: notes || '',
      date: date || Date.now()
    };

    booking.payments.push(newPayment);

    // 2. Recalculate totals
    const totalPaid = booking.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    booking.paidAmount = totalPaid.toString();

    // Calculate balance based on finalPayableAmount (which includes GST)
    booking.balanceAmount = Math.max(0, finalPayable - totalPaid).toString();

    // 3. Update status if fully paid
    if (totalPaid >= finalPayable && finalPayable > 0) {
      // Don't auto-set to paid if it's already done/completed, but maybe set to confirmed if pending
      if (['pending', 'upcoming'].includes(booking.status)) {
        booking.status = 'confirmed';
      }
    }

    await booking.save();

    // 4. Update related invoices to sync payment info
    if (booking.referenceGroupId) {
      await Invoice.updateMany(
        { referenceGroupId: booking.referenceGroupId },
        { 
          $set: { 
            totalPaid: totalPaid,
            payments: booking.payments // Sync the payment history to invoices too
          }
        }
      );
    }

    // 5. Reconcile client stats after payment
    await reconcileClientStats(booking.client, booking.email, booking.phone);

    res.status(200).json({ 
      message: 'Payment added successfully', 
      booking,
      newPayment 
    });

  } catch (error) {
    logger.error('Error adding payment:', error);
    res.status(500).json({ message: 'Server error adding payment' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// RECONCILIATION HELPER
// ─────────────────────────────────────────────────────────────────────────────
const reconcileClientStats = async (clientName, clientEmail, clientPhone) => {
  try {
    const clientPhoneDigits = String(clientPhone || '').replace(/\D/g, '');
    const last10 = clientPhoneDigits.length >= 10 ? clientPhoneDigits.slice(-10) : clientPhoneDigits;

    // 1. Find the client with a robust search
    let client = null;
    if (last10 && last10.length >= 7) {
      client = await Client.findOne({ phone: { $regex: new RegExp(`${last10}$`) }, isDeleted: { $ne: true } });
    }
    
    if (!client && clientEmail) {
      client = await Client.findOne({ email: clientEmail, isDeleted: { $ne: true } });
    }
    
    if (!client) {
      client = await Client.findOne({ name: { $regex: new RegExp(`^${clientName.trim()}$`, 'i') }, isDeleted: { $ne: true } });
    }

    if (!client) return;

    // 2. Find all bookings for this client
    const bookings = await Booking.find({
      $or: [
        { email: client.email },
        { phone: client.phone },
        { client: client.name }
      ],
      isDeleted: { $ne: true }
    }).lean();

    // 3. Aggregate
    let totalRevenue = 0;
    let totalBalance = 0;
    let jobCount = bookings.length;

    // Helper to safely parse numbers from strings that might contain currency symbols
    const parseCurrency = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const clean = String(val).replace(/[^0-9.]/g, '');
      return parseFloat(clean) || 0;
    };

    bookings.forEach(b => {
      // Use finalPayableAmount (Number) if available, otherwise parse totalAmount (String)
      const final = b.finalPayableAmount || parseCurrency(b.totalAmount);
      const paid = parseCurrency(b.paidAmount);
      
      totalRevenue += final;
      totalBalance += Math.max(0, final - paid);
    });

    // 4. Update client
    await Client.findByIdAndUpdate(client._id, {
      $set: {
        jobs: jobCount,
        totalamount: totalRevenue,
        revenue: `₹${totalRevenue.toLocaleString('en-IN')}`,
        balance: `₹${totalBalance.toLocaleString('en-IN')}`
      }
    });
  } catch (err) {
    logger.error(`Reconciliation failed for client ${clientName}:`, err.message);
  }
};

module.exports = {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking,
  checkAvailability,
  addPayment,
  reconcileClientStats
};