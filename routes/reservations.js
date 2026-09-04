const express = require('express');
const Reservation = require('../models/Reservation');
const Room = require('../models/Room');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const reservations = await Reservation.find(filter)
    .populate('guest')
    .populate('room')
    .sort({ checkInDate: -1 });
  res.json(reservations);
});

router.get('/:id', async (req, res) => {
  const reservation = await Reservation.findById(req.params.id).populate('guest').populate('room');
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
  res.json(reservation);
});

router.post('/', async (req, res) => {
  try {
    const { room, checkInDate, checkOutDate } = req.body;

    // Basic overlap check for the same room
    const overlapping = await Reservation.findOne({
      room,
      status: { $in: ['booked', 'checked_in'] },
      checkInDate: { $lt: new Date(checkOutDate) },
      checkOutDate: { $gt: new Date(checkInDate) },
    });
    if (overlapping) {
      return res.status(409).json({ message: 'Room is already booked for these dates' });
    }

    const reservation = await Reservation.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(await reservation.populate(['guest', 'room']));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(['guest', 'room']);
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    res.json(reservation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Check-in: marks reservation checked_in and room occupied
router.post('/:id/check-in', async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
  reservation.status = 'checked_in';
  reservation.actualCheckIn = new Date();
  await reservation.save();
  await Room.findByIdAndUpdate(reservation.room, { status: 'occupied' });
  res.json(reservation);
});

// Check-out: marks reservation checked_out and room dirty (needs housekeeping)
router.post('/:id/check-out', async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
  reservation.status = 'checked_out';
  reservation.actualCheckOut = new Date();
  await reservation.save();
  await Room.findByIdAndUpdate(reservation.room, { status: 'dirty' });
  res.json(reservation);
});

router.post('/:id/cancel', async (req, res) => {
  const reservation = await Reservation.findByIdAndUpdate(
    req.params.id,
    { status: 'cancelled' },
    { new: true }
  );
  res.json(reservation);
});

module.exports = router;
