const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name:        { type: String }, // Made optional to support frontend array format
  desc:        { type: String },
  price:       { type: String },
  category:    { type: String },
  icon:        { type: String },
  tag:         { type: String, default: null },
  tagColor:    { type: String, default: null },
  duration:    { type: String },
  items:       [{ name: String, price: String }] // Added explicitly to support Services.jsx payload
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);