/**
 * models/History.js
 * Stores every conversion a user performs.
 * Each document represents one conversion event.
 */

const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema(
  {
    // Reference to the user who performed the conversion
    user: {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : 'User',
      required : true,
    },

    // Conversion details
    category: {
      type     : String,
      required : true,
      // e.g. "length", "weight", "temperature", etc.
    },

    fromUnit: {
      type     : String,
      required : true,
      // e.g. "km", "kg", "celsius"
    },

    toUnit: {
      type     : String,
      required : true,
    },

    inputValue: {
      type     : Number,
      required : true,
    },

    outputValue: {
      type     : Number,
      required : true,
    },

    // Human-readable formula string shown to user
    formula: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true, // createdAt = when the conversion was made
  }
);

// Index for fast queries per user, sorted by date
HistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('History', HistorySchema);
