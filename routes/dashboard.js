const express = require('express');
const Room = require('../models/Room');
const Reservation = require('../models/Reservation');
const Invoice = require('../models/Invoice');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/stats', async (req, res) => {
  const [totalRooms, occupiedRooms, dirtyRooms, maintenanceRooms] = await Promise.all([
    Room.countDocuments(),
    Room.countDocuments({ status: 'occupied' }),
    Room.countDocuments({ status: 'dirty' }),
    Room.countDocuments({ status: 'maintenance' }),
  ]);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [arrivalsToday, departuresToday] = await Promise.all([
    Reservation.countDocuments({ checkInDate: { $gte: todayStart, $lte: todayEnd }, status: 'booked' }),
    Reservation.countDocuments({ checkOutDate: { $gte: todayStart, $lte: todayEnd }, status: 'checked_in' }),
  ]);

  const revenueAgg = await Invoice.aggregate([
    { $match: { status: { $in: ['paid', 'partially_paid'] } } },
    { $group: { _id: null, total: { $sum: '$paidAmount' } } },
  ]);

  const unpaidAgg = await Invoice.aggregate([
    { $match: { status: { $in: ['unpaid', 'partially_paid'] } } },
    { $group: { _id: null, total: { $sum: { $subtract: ['$total', '$paidAmount'] } } } },
  ]);

  res.json({
    totalRooms,
    occupiedRooms,
    availableRooms: totalRooms - occupiedRooms - dirtyRooms - maintenanceRooms,
    dirtyRooms,
    maintenanceRooms,
    occupancyRate: totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
    arrivalsToday,
    departuresToday,
    totalRevenueCollected: revenueAgg[0]?.total || 0,
    outstandingBalance: unpaidAgg[0]?.total || 0,
  });
});

module.exports = router;
