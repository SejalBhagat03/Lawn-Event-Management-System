const mongoose = require('mongoose')

const equipmentSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  status:      { type: String, enum: ['available','in-use','maintenance'], default: 'available' },
  lastService: { type: Date },
  photoUrl:    { type: String }  // Firebase image URL
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);
