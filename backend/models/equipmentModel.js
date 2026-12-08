const mongoose = require('mongoose');

const equipmentSchema = mongoose.Schema({
    equipmentId: { type: String, required: true, unique: true }, // e.g., 'EQ001'
    name: { type: String, required: true },
    type: { type: String }, // e.g., 'Riding Mower'
    serial: { type: String },
    lastService: { type: String },
    nextService: { type: String },
    status: { type: String, enum: ['operational', 'due-service', 'out-of-service'], default: 'operational' },
    condition: { type: Number } // e.g., 92
}, {
    timestamps: true
});

module.exports = mongoose.model('Equipment', equipmentSchema);
