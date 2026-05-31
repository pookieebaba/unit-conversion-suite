/**
 * routes/admin.routes.js
 */

const express = require('express');
const router  = express.Router();

const adminController        = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// All admin routes require authentication AND admin role
router.use(protect, adminOnly);

router.get('/users',                adminController.getAllUsers);
router.get('/stats',                adminController.getStats);
router.put('/users/:id/toggle',     adminController.toggleUserStatus);

module.exports = router;
