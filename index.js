const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Fallback so login doesn't break if .env wasn't bundled/found (e.g. in a packaged .exe).
// For real deployments, set JWT_SECRET in server/.env instead of relying on this default.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'hotel-app-default-secret-change-me-in-env-file';
  console.warn('[warning] No JWT_SECRET found in server/.env — using a default secret. Set your own in server/.env for better security.');
}

const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const guestRoutes = require('./routes/guests');
const reservationRoutes = require('./routes/reservations');
const invoiceRoutes = require('./routes/invoices');
const staffRoutes = require('./routes/staff');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
// app.use(cors());
const corsOptions = {
  origin: [
    "http://localhost:5173","https://hotel-sai-frontend.vercel.app"
    // Add your deployed frontend URL here
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));
// 
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hotel_management';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
