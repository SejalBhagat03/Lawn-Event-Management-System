const mongoose = require('mongoose');

const clientSchema = mongoose.Schema({
    clientId: { type: String, required: true, unique: true }, // e.g., C001
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    jobs: { type: Number, default: 0 },
    revenue: { type: String }, // e.g., "₹4,820"
    totalamount: { type: Number, default: 0 },
    balance: { type: String, default: '₹0' },
    since: { type: String }, // e.g., "Jan 2024"
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    tags: [{ type: String }], // e.g., ['Wedding', 'Regular']
    aadhaarFileName: { type: String, default: '' },
    aadhaarUrl: { type: String, default: '' },
    gstNumber: { type: String, default: '' },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, {
    timestamps: true
});

// Optimization: Add indexes for faster lookups during booking/reconciliation
clientSchema.index({ name: 1 });
clientSchema.index({ email: 1 });
clientSchema.index({ phone: 1 });
clientSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Client', clientSchema);
