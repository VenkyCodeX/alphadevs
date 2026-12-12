const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true, maxlength: 100 },
  email:   { type: String, required: true, trim: true, lowercase: true },
  subject: { type: String, trim: true, maxlength: 200, default: 'Portfolio Inquiry' },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  business: { type: String, trim: true, maxlength: 150 },
  phone: { type: String, trim: true, maxlength: 24 },
  industry: { type: String, trim: true, maxlength: 100 },
  consentedAt: Date,
  ip:      { type: String },
  read:    { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
