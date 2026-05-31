/**
 * models/Favorite.js
 * Allows users to save frequently used conversions as favorites.
 * Each document is a named, reusable conversion pair.
 */

const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema(
  {
    user: {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : 'User',
      required : true,
    },

    // Optional label the user gives this favorite
    label: {
      type    : String,
      trim    : true,
      maxlength: [60, 'Label too long'],
      default : '',
    },

    category : { type: String, required: true },
    fromUnit : { type: String, required: true },
    toUnit   : { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

// A user cannot save the exact same category+fromUnit+toUnit combo twice
FavoriteSchema.index({ user: 1, category: 1, fromUnit: 1, toUnit: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', FavoriteSchema);
