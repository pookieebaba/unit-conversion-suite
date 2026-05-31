/**
 * controllers/user.controller.js
 * User profile management (update name, theme, password).
 */

const User = require('../models/User');

// ── Get Profile ───────────────────────────────────────────────
// GET /api/users/profile  (protected)
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Update Profile ────────────────────────────────────────────
// PUT /api/users/profile  (protected)
exports.updateProfile = async (req, res) => {
  try {
    const { name, avatar, preferredTheme } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, avatar, preferredTheme },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Profile updated', user: updatedUser.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Change Password ───────────────────────────────────────────
// PUT /api/users/change-password  (protected)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Fetch user with password field
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword; // Pre-save hook will hash it
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
