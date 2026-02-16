const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

console.log('🔥 BACKEND APP.JS LOADED');

const app = express();

/* =====================
   CORS (SAFE)
===================== */
app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  })
);

/* =====================
   Body Parsers
===================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =====================
   MongoDB Connection
===================== */
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/neurotrackr')
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

/* =====================
   Routes
===================== */
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sleep', require('./routes/sleep'));
app.use('/api/stress', require('./routes/stress'));
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/menstrual', require('./routes/menstrual'));

/* =====================
   Health Check
===================== */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'NeuroTrackr API is running',
  });
});

/* =====================
   Error Handler
===================== */
app.use(require('./middleware/errorHandler'));

/* =====================
   Server
===================== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
