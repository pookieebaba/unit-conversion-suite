/**
 * routes/conversion.routes.js
 * Conversion endpoints. Auth is optional — history saved only if logged in.
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const conversionController = require('../controllers/conversion.controller');
const validate             = require('../middleware/validate.middleware');
const { protect }          = require('../middleware/auth.middleware');

// Middleware that attaches user if token present, but doesn't block if absent
const optionalAuth = async (req, res, next) => {
  const jwt  = require('jsonwebtoken');
  const User = require('../models/User');

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token   = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      req.user      = await User.findById(decoded.id).select('-password');
    } catch (_) {
      // Invalid token: continue as guest
    }
  }
  next();
};

// ── GET /api/convert/categories ──────────────────────────────
router.get('/categories', conversionController.getCategories);

// ── GET /api/convert/units/:category ─────────────────────────
router.get('/units/:category', conversionController.getUnits);

// ── POST /api/convert ─────────────────────────────────────────
router.post(
  '/',
  optionalAuth,
  [
    body('category') .trim().notEmpty().withMessage('Category is required'),
    body('fromUnit') .trim().notEmpty().withMessage('fromUnit is required'),
    body('toUnit')   .trim().notEmpty().withMessage('toUnit is required'),
    body('value')    .isNumeric().withMessage('Value must be a number'),
  ],
  validate,
  conversionController.performConversion
);

module.exports = router;
