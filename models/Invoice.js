const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    reservation: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
    guest: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
    lineItems: [lineItemSchema],
    total: { type: Number, required: true },
    status: { type: String, enum: ['unpaid', 'paid', 'partially_paid', 'refunded'], default: 'unpaid' },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'bank_transfer', 'other'] },
    paidAmount: { type: Number, default: 0 },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
