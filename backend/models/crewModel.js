const mongoose = require('mongoose');

const crewSchema = mongoose.Schema({
    crewId: { type: String, required: true, unique: true }, // e.g., 'E001'
    name: { type: String, required: true },
    role: { type: String },
    team: { type: String },
    status: { type: String }, // e.g., 'On Duty', 'Off Duty', 'Leave'
    jobs: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    phone: { type: String },
    email: { type: String },
    joined: { type: String },
    initials: { type: String },
    gradient: { type: String }
}, {
    timestamps: true
});

module.exports = mongoose.model('Crew', crewSchema);
