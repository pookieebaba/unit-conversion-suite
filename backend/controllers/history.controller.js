/**
 * controllers/history.controller.js
 * CRUD for a user's conversion history.
 */

const History = require('../models/History');

// ── Get History ───────────────────────────────────────────────
// GET /api/history  (protected)
exports.getHistory = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    // Optional filter by category
    const filter = { user: req.user._id };
    if (req.query.category) filter.category = req.query.category;

    const [records, total] = await Promise.all([
      History.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      History.countDocuments(filter),
    ]);

    res.json({
      success    : true,
      records,
      pagination : { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Delete One History Record ─────────────────────────────────
// DELETE /api/history/:id  (protected)
exports.deleteHistoryRecord = async (req, res) => {
  try {
    const record = await History.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Clear All History ─────────────────────────────────────────
// DELETE /api/history  (protected)
exports.clearHistory = async (req, res) => {
  try {
    await History.deleteMany({ user: req.user._id });
    res.json({ success: true, message: 'Conversion history cleared' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
