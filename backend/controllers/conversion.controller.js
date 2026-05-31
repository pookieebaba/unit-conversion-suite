/**
 * controllers/conversion.controller.js
 * Handles conversion requests, saves history, and returns unit lists.
 */

const { convert, getUnitsForCategory, getAllCategories } = require('../utils/conversionEngine');
const History = require('../models/History');

// ── Perform Conversion ────────────────────────────────────────
// POST /api/convert
exports.performConversion = async (req, res) => {
  try {
    const { category, fromUnit, toUnit, value } = req.body;

    // Run the conversion
    const { result, formula } = convert(category, value, fromUnit, toUnit);

    // If user is authenticated, save to history
    if (req.user) {
      await History.create({
        user       : req.user._id,
        category,
        fromUnit,
        toUnit,
        inputValue : parseFloat(value),
        outputValue: result,
        formula,
      });
    }

    res.json({
      success  : true,
      result,
      formula,
      category,
      fromUnit,
      toUnit,
      inputValue: parseFloat(value),
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── Get All Categories ────────────────────────────────────────
// GET /api/convert/categories
exports.getCategories = (req, res) => {
  const categories = getAllCategories();
  res.json({ success: true, categories });
};

// ── Get Units for a Category ──────────────────────────────────
// GET /api/convert/units/:category
exports.getUnits = (req, res) => {
  const { category } = req.params;
  const units = getUnitsForCategory(category);

  if (!units.length) {
    return res.status(404).json({ success: false, message: `No units found for category: ${category}` });
  }

  res.json({ success: true, category, units });
};
