const mongoose = require('mongoose');

const invoiceSchema = mongoose.Schema({
  invoiceId: { type: String, unique: true },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  referenceGroupId: { type: String, index: true },
  client:    { type: String, required: true },
  pkg:       { type: String },
  lawns:     { type: [String], default: [] },
  amount:    { type: String, required: true }, // Display string
  totalPaid:    { type: Number, default: 0 },
  bookingTotal: { type: Number, default: 0 },
  issued:    { type: String },
  due:       { type: String },
  status:    { type: String, enum: ['paid', 'unpaid', 'overdue'], default: 'unpaid' },
  
  invoiceType: { type: String, enum: ['kaccha', 'pakka'], required: true },
  
  // Billing Breakdown
  baseAmount:       { type: Number, default: 0 },
  gstBaseAmount:    { type: Number, default: 0 }, // If pakka
  kacchaBaseAmount: { type: Number, default: 0 }, // If kaccha
  cgst:             { type: Number, default: 0 },
  sgst:             { type: Number, default: 0 },
  gstTotal:         { type: Number, default: 0 },
  gstRate:          { type: Number, default: 18 },
  discount:         { type: Number, default: 0 },
  finalAmount:      { type: Number, required: true },

  // Compliance Fields
  actual_collection_total:  { type: Number },
  reported_package_value:   { type: Number },
  compliance_taxable_base:  { type: Number },
  compliance_gst_component: { type: Number },

  bizName:   { type: String },
  bizAddress:{ type: String },
  bizGST:    { type: String },
  custName:  { type: String },
  custPhone: { type: String },
  custGST:   { type: String },
  custAddress: { type: String, default: '' },
  notes:     { type: String },
  items:     [{ desc: String, qty: Number, rate: Number }],
  
  // Snapshot of payments for the invoice
  payments: [{
    amount: Number,
    date: Date,
    method: String,
    transactionId: String,
    notes: String
  }],

  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  isBalanceStatement: { type: Boolean, default: false },
  pdfUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);