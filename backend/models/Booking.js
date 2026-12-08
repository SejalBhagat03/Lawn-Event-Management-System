const mongoose = require('mongoose');

/**
 * CustomService sub-document
 * Matches the service objects the frontend selects in Custom Package flow.
 * Fields mirror Service.js so a picked service drops in without transformation.
 */
const customServiceSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true },
    category:  { type: String, default: null },
    price:     { type: String, default: null },   // e.g. "₹5,000"
    desc:      { type: String, default: null },
    icon:      { type: String, default: null },
    tag:       { type: String, default: null },
    tagColor:  { type: String, default: null },
    duration:  { type: String, default: null },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────────────
    bookingId: { type: String, required: true, unique: true },  // e.g. '#1714012345678'

    // ── Client ────────────────────────────────────────────────────────────────
    client:    { type: String, required: true },
    phone:     { type: String, default: '' },
    altPhone:  { type: String, default: '' },
    email:     { type: String, required: true },
    address:   { type: String, default: '' },

    // ── Package & Event ───────────────────────────────────────────────────────
    pkg:       { type: String, required: true },
    etype:     { type: String, default: '' },

    // ── Date / Time ───────────────────────────────────────────────────────────
    // dateMode: 'single' (default) or 'multiple'
    dateMode:      { type: String, enum: ['single', 'multiple'], default: 'single' },
    date:          { type: String, default: '' },   // "Mar 30, 2026" (single) or range label
    eventDateFrom: { type: String, default: '' },   // ISO "2026-03-30" (multiple only)
    eventDateTo:   { type: String, default: '' },   // ISO "2026-04-01" (multiple only)
    time:          { type: String, default: '' },   // "10:00 AM"
    endTime:       { type: String, default: '' },   // "4:00 PM"

    // Indexed Date objects for conflict detection (single-date bookings only)
    start: { type: Date, index: true, default: null },
    end:   { type: Date, index: true, default: null },

    // ── Booking Details ───────────────────────────────────────────────────────
    crew:   { type: String, default: '' },
    assignedStaff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    amount: { type: String, default: '' },   // display string e.g. "₹25,000" / "Custom Quote"
    venue:  { type: String, default: '' },
    lawns:  { type: [String], default: [] },
    guests: { type: String, default: '' },
    notes:  { type: String, default: '' },

    // ── Status & Recurrence ───────────────────────────────────────────────────
    status: {
      type:    String,
      enum:    ['upcoming', 'ongoing', 'done', 'confirmed', 'pending', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    recurring: {
      type:    String,
      enum:    ['none', 'weekly', 'monthly'],
      default: 'none',
    },

    // ── Document field (Firebase upload - commented out on frontend) ───────────
    // Stored as a plain filename string when/if the upload is re-enabled.
    // Gracefully defaults to empty string so existing bookings are unaffected.
    aadhaarFileName: { type: String, default: '' },
    aadhaarUrl:      { type: String, default: '' },  // Firebase URL - populated later
    aadhaarNumber:   { type: String, default: '' },

    // ── Custom Package ────────────────────────────────────────────────────────
    customServices: { type: [customServiceSchema], default: [] },

    // ── Payment ───────────────────────────────────────────────────────────────
    totalAmount:   { type: String, default: '' },   // numeric string "25000"
    paidAmount:    { type: String, default: '' },   // numeric string "10000"
    balanceAmount: { type: String, default: '0' },  // auto-derived

    // ── Billing Enhancements ──────────────────────────────────────────────────
    bookingBaseAmount:  { type: Number, default: 0 },  // Original Total
    gstBaseAmount:      { type: Number, default: 0 },  // User Input (G)
    kacchaAmount:       { type: Number, default: 0 },  // Total - G
    finalPayableAmount: { type: Number, default: 0 },  // Total + 18% of G
    
    originalAmount:     { type: Number, default: 0 },
    editedAmount:       { type: Number, default: 0 },
    discountApplied:    { type: Number, default: 0 },
    gstTotal:           { type: Number, default: 0 },
    manualGstRate:      { type: String, default: "18" },
    
    isInvoiceLocked:  { type: Boolean, default: false },
    referenceGroupId: { type: String, index: true },
    
    pakkaInvoiceId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
    kacchaInvoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },

    gstNumber:       { type: String, default: '' },
    paymentMethod:   { type: String, enum: ['Cash', 'Card', 'UPI', 'Cheque'], default: 'Cash' },
    transactionId:   { type: String, default: '' },
    chequeNumber:    { type: String, default: '' },

    notes:          { type: String },
    aadhaarFileName:{ type: String },
    
    // ── Payment History (Installments) ────────────────────────────────────────
    payments: [{
      amount:        { type: Number, required: true },
      date:          { type: Date, default: Date.now },
      method:        { type: String, enum: ['Cash', 'Card', 'UPI', 'Cheque', 'Transfer'], default: 'Cash' },
      transactionId: { type: String, default: '' },
      notes:         { type: String, default: '' }
    }],

    isDeleted:      { type: Boolean, default: false },
    deletedAt:      { type: Date, default: null },

    // ── Professional Features ────────────────────────────────────────────────
    resources:      { type: [String], default: [] }, // ['Big Lawn', 'Pool', 'Room 101']
    auditTrail: [{
      field:     { type: String },
      oldVal:    { type: mongoose.Schema.Types.Mixed },
      newVal:    { type: mongoose.Schema.Types.Mixed },
      reason:    { type: String },
      timestamp: { type: Date, default: Date.now }
    }],
},
  { timestamps: true }
);

// Optimization: Add indexes for faster lookups during reconciliation and search
bookingSchema.index({ client: 1 });
bookingSchema.index({ phone: 1 });
bookingSchema.index({ email: 1 });
bookingSchema.index({ isDeleted: 1 });
bookingSchema.index({ createdAt: -1 }); // Fast sorting for latest bookings
bookingSchema.index({ assignedStaff: 1 });

module.exports = mongoose.model('Booking', bookingSchema);