const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    type: { type: String, enum: ['single', 'double', 'deluxe', 'suite'], default: 'single' },
    floor: { type: Number, default: 1 },
    pricePerNight: { type: Number, required: true },
    status: {
      type: String,
      enum: ['available', 'occupied', 'dirty', 'maintenance'],
      default: 'available',
    },
    amenities: [{ type: String }],
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
