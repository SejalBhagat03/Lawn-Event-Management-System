const mongoose = require('mongoose');
const Invoice = require('../models/invoiceModel');
const Booking = require('../models/Booking');
const Counter = require('../models/counterModel');
const Trash = require('../models/trashModel');
const { calculateSplitInvoices } = require('../services/billingEngine');
const { clearCache } = require('../middleware/redisMiddleware');
const logger = require('../utils/logger');

// Helper to get next sequential ID: UTP-2026-0001
const getNextInvoiceId = async () => {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate({ id: 'invoiceId' }, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
  const seqStr = String(counter.seq).padStart(4, '0');
  return `UTP-${year}-${seqStr}`;
};

// Helper to get next sequential Group ID: INV-GROUP-2026-0001
const getNextGroupId = async () => {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate({ id: 'groupId' }, { $inc: { seq: 1 } }, { returnDocument: 'after', upsert: true });
  const seqStr = String(counter.seq).padStart(4, '0');
  return `INV-GROUP-${year}-${seqStr}`;
};

// ── GET /api/invoices ────────────────────────────────────────────────────────
const getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ isDeleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json(invoices);
  } catch (error) {
    next(error);
  }
};

// ── POST /api/invoices (Generate Dual Bills) ──────────────────────────────────
const createInvoice = async (req, res, next) => {
  try {
    const { bookingId, gstBaseAmount } = req.body;

    if (!bookingId) {
      res.status(400);
      throw new Error('Booking ID is required');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.isInvoiceLocked) {
      return res.status(403).json({ message: 'Booking is locked. Invoices have already been generated for this record.' });
    }

    const totalAmount = parseFloat(booking.totalAmount) || 0;
    const discount = parseFloat(booking.discountApplied) || 0;
    const manualGstRate = req.body.manualGstRate ? parseFloat(req.body.manualGstRate) / 100 : null;
    
    // 1. Calculate Split using the centralized Billing Engine
    const paidAmount = parseFloat(booking.paidAmount) || 0;
    const split = calculateSplitInvoices(totalAmount, gstBaseAmount, discount, manualGstRate, paidAmount);

    const referenceGroupId = await getNextGroupId();
    const invoices = [];

    // 2. Generate Pakka Bill (if G > 0)
    if (split.summary.gstBaseAmount > 0) {
      const pakkaId = await getNextInvoiceId();
      const pakka = await Invoice.create({
        ...split.pakka,
        status:    'unpaid',
        invoiceId: pakkaId,
        referenceGroupId,
        bookingId: booking._id,
        client:    booking.client,
        pkg:       booking.pkg,
        lawns:     booking.lawns || [],
        amount:    `₹${split.pakka.finalAmount.toLocaleString('en-IN')}`,
        issued:    new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        due:       booking.date,
        custName:  booking.client,
        custPhone: booking.phone,
        discount:  split.summary.discountApplied,
        gstBaseAmount: split.summary.gstBaseAmount,
        totalPaid: split.summary.totalPaid,
        bookingTotal: split.summary.pakkaTotal
      });
      invoices.push(pakka);
      booking.pakkaInvoiceId = pakka._id;
    }

    // 3. Generate Kaccha Bill (if Kaccha > 0)
    if (split.summary.baseAfterDiscount > 0) {
      const kacchaId = await getNextInvoiceId();
      const kaccha = await Invoice.create({
        ...split.kaccha,
        status:    'unpaid',
        invoiceId: kacchaId,
        referenceGroupId,
        bookingId: booking._id,
        client:    booking.client,
        pkg:       booking.pkg,
        lawns:     booking.lawns || [],
        amount:    `₹${split.kaccha.finalAmount.toLocaleString('en-IN')}`,
        issued:    new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        due:       booking.date,
        custName:  booking.client,
        custPhone: booking.phone,
        kacchaBaseAmount: split.summary.baseAfterDiscount,
        isBalanceStatement: true,
        totalPaid: split.summary.totalPaid,
        bookingTotal: split.summary.pakkaTotal
      });
      invoices.push(kaccha);
      booking.kacchaInvoiceId = kaccha._id;
    }

    // 4. Update Booking with Link & Lock
    booking.gstBaseAmount = split.summary.gstBaseAmount;
    booking.kacchaAmount = split.summary.baseAfterDiscount;
    booking.finalPayableAmount = split.summary.finalPayableAmount;
    booking.referenceGroupId = referenceGroupId;
    booking.isInvoiceLocked = true;
    
    await booking.save();

    // 5. Trigger Email (Ensure PDFs exist first)
    const { sendInvoiceEmails } = require('../utils/emailService');
    const { ensureInvoicePDF } = require('../services/pdfService');
    const pakka = invoices.find(i => i.invoiceType === 'pakka');
    const kaccha = invoices.find(i => i.invoiceType === 'kaccha');
    
    // Background generation and sending
    (async () => {
       if (pakka) await ensureInvoicePDF(pakka);
       if (kaccha) await ensureInvoicePDF(kaccha);
       if (pakka || kaccha) {
         await sendInvoiceEmails(booking, pakka, kaccha);
       }
    })().catch(err => logger.error('[AutoInvoiceEmail] Failed:', err));

    // 6. Invalidate caches
    await clearCache('db:invoices');
    await clearCache('db:bookings');
    await clearCache('db:dashboard');

    res.status(201).json({ 
      message: 'Invoices generated successfully', 
      invoices,
      booking 
    });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/invoices/:id (Independent Edit) ──────────────────────────────────
const updateInvoice = async (req, res, next) => {
  try {
    const { baseAmount, gstRate, discount, status, client, pkg, items } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    // Independent Recalculation
    let finalAmount = invoice.finalAmount;
    if (invoice.invoiceType === 'pakka') {
      const gRate = parseFloat(gstRate || invoice.gstRate || 18) / 100;
      const base = parseFloat(baseAmount !== undefined ? baseAmount : invoice.baseAmount);
      const gstTotal = base * gRate;
      invoice.baseAmount = base;
      invoice.gstRate = parseFloat(gstRate || invoice.gstRate || 18);
      invoice.gstTotal = gstTotal;
      invoice.cgst = gstTotal / 2;
      invoice.sgst = gstTotal / 2;
      finalAmount = base + gstTotal;
    } else {
      const base = parseFloat(baseAmount !== undefined ? baseAmount : invoice.baseAmount);
      const disc = parseFloat(discount !== undefined ? discount : invoice.discount);
      invoice.baseAmount = base;
      invoice.discount = disc;
      finalAmount = Math.max(0, base - disc);
    }

    invoice.finalAmount = finalAmount;
    invoice.amount = `₹${finalAmount.toLocaleString('en-IN')}`;
    if (status) invoice.status = status;
    if (client) invoice.client = client;
    if (pkg)    invoice.pkg = pkg;
    if (items)  invoice.items = items;

    await invoice.save();

    // ── Bidirectional Sync: Update the linked Booking ──
    if (invoice.bookingId) {
      const booking = await Booking.findById(invoice.bookingId);
      if (booking) {
        if (invoice.invoiceType === 'pakka') {
          // Sync GST details
          booking.gstBaseAmount = invoice.baseAmount;
          booking.manualGstRate = String(invoice.gstRate);
        } else {
          // Sync Discount details
          booking.discountApplied = invoice.discount;
        }
        
        if (client) booking.client = client;

        // Recalculate Booking based on updated Pakka invoice
        // In the new logic, Pakka baseAmount IS the Package Amount
        const pakka = await Invoice.findOne({ referenceGroupId: invoice.referenceGroupId, invoiceType: 'pakka', isDeleted: { $ne: true } });
        
        if (pakka) {
            booking.totalAmount = pakka.baseAmount.toString();
            booking.discountApplied = pakka.discount || 0;
            booking.manualGstRate = (pakka.gstRate || 18).toString();
        }

        // Recalculate final totals in Booking using centralized engine
        const disc = booking.discountApplied || 0;
        const gRate = parseFloat(booking.manualGstRate || "18") / 100;
        const paid = parseFloat(booking.paidAmount || 0);
        const split = calculateSplitInvoices(parseFloat(booking.totalAmount), booking.gstBaseAmount, disc, gRate, paid);

        booking.finalPayableAmount = split.summary.finalPayableAmount;
        booking.kacchaAmount = split.summary.baseAfterDiscount;
        booking.balanceAmount = split.summary.balanceDue.toString();

        await booking.save();
      }
    }
    
    await clearCache('db:invoices');
    await clearCache('db:dashboard');

    res.status(200).json(invoice);
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/invoices/:id (Soft Delete) ───────────────────────────────────
const deleteInvoice = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const invoice = await Invoice.findById(req.params.id).session(session);
    if (!invoice) {
       await session.abortTransaction();
       session.endSession();
       return res.status(404).json({ message: 'Invoice not found' });
    }

    const now = new Date();
    await Invoice.findByIdAndUpdate(req.params.id, { $set: { isDeleted: true, deletedAt: now } }, { session });
    
    // Logic to move to trash or other cascade if needed can be added here
    
    await session.commitTransaction();
    session.endSession();
    await clearCache('db:invoices');
    res.status(200).json({ message: 'Invoice moved to Recycle Bin' });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// ── GET /api/invoices/:id ────────────────────────────────────────────────────
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).lean();
    if (!invoice) {
      res.status(404);
      throw new Error('Invoice not found');
    }
    res.status(200).json(invoice);
  } catch (error) {
    next(error);
  }
};

const sendInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) {
      logger.error(`[ShareInvoice] Invoice not found: ${id}`);
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const booking = await Booking.findById(invoice.bookingId);
    if (!booking) {
      logger.error(`[ShareInvoice] Linked booking not found for invoice: ${id}`);
      return res.status(404).json({ message: 'Linked booking not found' });
    }

    // Find all invoices in this group to send both Pakka and Kaccha
    let invoices = [];
    if (invoice.referenceGroupId) {
      invoices = await Invoice.find({ 
        referenceGroupId: invoice.referenceGroupId,
        isDeleted: { $ne: true }
      });
    } else {
      invoices = [invoice];
    }

    console.log(`[ShareInvoice] Request received for Booking ID: ${booking.bookingId}`);

    const { generateInvoicePDF } = require('../services/pdfService');
    const pakka = invoices.find(i => i.invoiceType === 'pakka');
    const kaccha = invoices.find(i => i.invoiceType === 'kaccha');

    console.log(`[ShareInvoice] Found ${pakka ? 'Pakka' : 'No Pakka'} and ${kaccha ? 'Kaccha' : 'No Kaccha'}`);

    let pakkaBuffer, kacchaBuffer;

    if (pakka) {
      console.log(`[ShareInvoice] Processing Pakka PDF...`);
      const res = await generateInvoicePDF(booking._id, 'pakka');
      pakkaBuffer = res.buffer;
      pakka.pdfUrl = res.url;
      await pakka.save();
      console.log(`[ShareInvoice] Pakka PDF Result: ${pakka.pdfUrl}`);
    }
    
    if (kaccha) {
      console.log(`[ShareInvoice] Processing Kaccha PDF...`);
      const res = await generateInvoicePDF(booking._id, 'kaccha');
      kacchaBuffer = res.buffer;
      kaccha.pdfUrl = res.url;
      await kaccha.save();
      console.log(`[ShareInvoice] Kaccha PDF Result: ${kaccha.pdfUrl}`);
    }

    const { sendInvoiceEmails } = require('../utils/emailService');
    console.log(`[ShareInvoice] Triggering Email Service...`);
    const success = await sendInvoiceEmails(booking, pakka, kaccha, pakkaBuffer, kacchaBuffer);

    if (success) {
      res.status(200).json({ message: 'Invoices shared successfully' });
    } else {
      logger.error(`[ShareInvoice] Email service returned failure for ${booking.bookingId}`);
      res.status(500).json({ message: 'Failed to send email. Check backend logs.' });
    }
  } catch (error) {
    logger.error(`[ShareInvoice] Internal Error:`, error);
    next(error);
  }
};

const recycleInvoice = async (req, res) => { /* logic */ };
const restoreInvoice = async (req, res) => { /* logic */ };

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  deleteInvoice,
  recycleInvoice,
  restoreInvoice,
  updateInvoice,
  sendInvoice
};
