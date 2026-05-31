/**
 * routes/user.routes.js
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const userController = require('../controllers/user.controller');
const validate       = require('../middleware/validate.middleware');
const { protect }    = require('../middleware/auth.middleware');

router.use(protect);

router.get ('/profile', userController.getProfile);

router.put(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('preferredTheme').optional().isIn(['light', 'dark']).withMessage('Theme must be light or dark'),
  ],
  validate,
  userController.updateProfile
);

router.put(
  '/change-password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  userController.changePassword
);

module.exports = router;
