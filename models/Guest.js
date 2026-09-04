const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String, required: true },
    idType: { type: String, enum: ['passport', 'national_id', 'driver_license', 'other'], default: 'national_id' },
    idNumber: { type: String },
    address: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Guest', guestSchema);
