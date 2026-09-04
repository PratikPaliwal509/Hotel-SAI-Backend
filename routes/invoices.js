const express = require('express');
const Invoice = require('../models/Invoice');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const invoices = await Invoice.find(filter).populate('guest').populate('reservation').sort({ createdAt: -1 });
  res.json(invoices);
});

router.get('/:id', async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('guest').populate('reservation');
  if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
  res.json(invoice);
});

router.post('/', async (req, res) => {
  try {
    const { lineItems = [] } = req.body;
    const total = lineItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const invoice = await Invoice.create({ ...req.body, total });
    res.status(201).json(await invoice.populate(['guest', 'reservation']));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/pay', async (req, res) => {
  try {
    const { amount, paymentMethod } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    invoice.paidAmount += Number(amount);
    invoice.paymentMethod = paymentMethod;
    invoice.status = invoice.paidAmount >= invoice.total ? 'paid' : 'partially_paid';
    await invoice.save();
    res.json(invoice);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await Invoice.findByIdAndDelete(req.params.id);
  res.json({ message: 'Invoice deleted' });
});

module.exports = router;
