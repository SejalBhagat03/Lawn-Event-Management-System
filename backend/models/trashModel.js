// models/Trashmodel.js
const mongoose = require('mongoose');

/**
 * Trash collection - stores soft-deleted documents with their related data.
 * Designed to be generic so future collections (e.g. "Service") can be trashed
 * without schema changes - just pass a different originalCollection string.
 */
const trashSchema = new mongoose.Schema(
  {
    // ── Source info ────────────────────────────────────────────────────────────
    originalCollection: {
      type: String,
      required: true,
      enum: ['Booking', 'Invoice'], // extend this enum as new collections are added
      index: true,
    },
    originalId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    // ── Snapshot of the deleted primary document ───────────────────────────────
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    // ── Related documents captured at the time of deletion ─────────────────────
    relatedData: {
      client: { type: mongoose.Schema.Types.Mixed, default: null },
      invoices: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },

    // ── Metadata ───────────────────────────────────────────────────────────────
    deletedAt: { type: Date, default: Date.now, index: true },
  },
  { versionKey: false }
);

// ✅ FIX: Prevent OverwriteModelError
const Trash = mongoose.models.Trash || mongoose.model('Trash', trashSchema);

module.exports = Trash;