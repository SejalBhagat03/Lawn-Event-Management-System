const mongoose = require('mongoose');

const packageSchema = mongoose.Schema({
    pkgId:      { type: String },
    cat:        { type: String, required: true },
    emoji:      { type: String },
    tier:       { type: String, enum: ['silver', 'gold', 'platinum'], default: 'silver' },
    etype:      { type: String },
    name:       { type: String, required: true },
    price:      { type: String, required: true },
    color:      { type: String },
    bg:         { type: String },
    featured:   { type: Boolean, default: false },
    desc:       { type: String },
    features:   [{ type: String }],
    serviceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],  
}, { timestamps: true });

module.exports = mongoose.model('Package', packageSchema);