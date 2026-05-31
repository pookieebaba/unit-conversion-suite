/**
 * controllers/favorite.controller.js
 * Manage saved favorite conversions for authenticated users.
 */

const Favorite = require('../models/Favorite');

// ── Get Favorites ─────────────────────────────────────────────
// GET /api/favorites  (protected)
exports.getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Add Favorite ──────────────────────────────────────────────
// POST /api/favorites  (protected)
exports.addFavorite = async (req, res) => {
  try {
    const { category, fromUnit, toUnit, label } = req.body;

    // Duplicate check handled by unique index — wrap gracefully
    const favorite = await Favorite.create({
      user : req.user._id,
      category,
      fromUnit,
      toUnit,
      label : label || `${fromUnit} → ${toUnit}`,
    });

    res.status(201).json({ success: true, favorite, message: 'Favorite saved' });
  } catch (error) {
    if (error.code === 11000) {
      // Duplicate key error from unique index
      return res.status(409).json({ success: false, message: 'This conversion is already in your favorites' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Delete Favorite ───────────────────────────────────────────
// DELETE /api/favorites/:id  (protected)
exports.deleteFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!favorite) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }

    res.json({ success: true, message: 'Favorite removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
