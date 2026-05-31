/**
 * routes/auth.routes.js
 * Authentication endpoints: register, login, get current user.
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const authController = require('../controllers/auth.controller');
const validate       = require('../middleware/validate.middleware');
const { protect }    = require('../middleware/auth.middleware');

// ── POST /api/auth/register ──────────────────────────────────
router.post(
  '/register',
  [
    body('name')    .trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email')   .isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.register
);

// ── POST /api/auth/login ─────────────────────────────────────
router.post(
  '/login',
  [
    body('email')   .isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login
);

// ── GET /api/auth/me ─────────────────────────────────────────
router.get('/me', protect, authController.getMe);

module.exports = router;
