/**
 * server.js
 * Main entry point for the Unit Conversion Suite backend.
 * Sets up Express, connects to MongoDB, and mounts all routes.
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// ── Import route files ──────────────────────────────────────────
const authRoutes       = require('./routes/auth.routes');
const conversionRoutes = require('./routes/conversion.routes');
const historyRoutes    = require('./routes/history.routes');
const favoriteRoutes   = require('./routes/favorite.routes');
const userRoutes       = require('./routes/user.routes');
const adminRoutes      = require('./routes/admin.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Global Rate Limiter ─────────────────────────────────────────
const limiter = rateLimit({
  windowMs : parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max      : parseInt(process.env.RATE_LIMIT_MAX)        || 100,
  message  : { success: false, message: 'Too many requests, please try again later.' },
});

// ── Middleware ──────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*', credentials: true }));
app.use(express.json());                     // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('dev'));                       // HTTP request logger
app.use('/api', limiter);                    // Apply rate limit to all /api routes

// ── Routes ──────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/convert',     conversionRoutes);
app.use('/api/history',     historyRoutes);
app.use('/api/favorites',   favoriteRoutes);
app.use('/api/users',       userRoutes);
app.use('/api/admin',       adminRoutes);

// ── Health Check ────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Unit Conversion Suite API is running 🚀', timestamp: new Date() });
});

// ── 404 Handler ─────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Global Error Handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(err.status || 500).json({
    success : false,
    message : err.message || 'Internal Server Error',
  });
});

// ── Connect to MongoDB and Start Server ─────────────────────────
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/unit_conversion_suite')
  .then(() => {
    console.log('✅  MongoDB connected successfully');
    app.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
