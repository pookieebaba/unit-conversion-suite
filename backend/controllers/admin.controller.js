/**
 * controllers/admin.controller.js
 * Admin-only endpoints: view all users, toggle active status.
 */

const User    = require('../models/User');
const History = require('../models/History');

// ── Get All Users ─────────────────────────────────────────────
// GET /api/admin/users  (admin)
exports.getAllUsers = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.json({
      success    : true,
      users,
      pagination : { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Toggle User Active Status ─────────────────────────────────
// PUT /api/admin/users/:id/toggle  (admin)
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot modify your own account' });
    }

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({
      success : true,
      message : `User ${user.isActive ? 'activated' : 'deactivated'}`,
      user    : user.toSafeObject(),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Get Dashboard Stats ───────────────────────────────────────
// GET /api/admin/stats  (admin)
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, activeUsers, totalConversions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      History.countDocuments(),
    ]);

    // Top categories by usage
    const topCategories = await History.aggregate([
      { $group : { _id: '$category', count: { $sum: 1 } } },
      { $sort  : { count: -1 } },
      { $limit : 5 },
    ]);

    res.json({
      success  : true,
      stats    : { totalUsers, activeUsers, totalConversions, topCategories },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
