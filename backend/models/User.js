/**
 * models/User.js
 * Mongoose schema for User documents.
 * Stores authentication info, profile data, and role.
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    // ── Basic Info ────────────────────────────────────────────
    name: {
      type     : String,
      required : [true, 'Name is required'],
      trim     : true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type     : String,
      required : [true, 'Email is required'],
      unique   : true,
      lowercase: true,
      trim     : true,
      match    : [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },

    password: {
      type     : String,
      required : [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select   : false, // Never return password in queries by default
    },

    // ── Role ──────────────────────────────────────────────────
    role: {
      type    : String,
      enum    : ['user', 'admin'],
      default : 'user',
    },

    // ── Profile ───────────────────────────────────────────────
    avatar: {
      type    : String,
      default : '', // URL to avatar image (optional)
    },

    preferredTheme: {
      type    : String,
      enum    : ['light', 'dark'],
      default : 'light',
    },

    // ── Account Status ────────────────────────────────────────
    isActive: {
      type    : Boolean,
      default : true,
    },

    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// ── Pre-save Hook: Hash password before saving ────────────────
UserSchema.pre('save', async function (next) {
  // Only hash if password was modified (or is new)
  if (!this.isModified('password')) return next();

  const salt    = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance Method: Compare entered password with hashed ─────
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// ── Instance Method: Return safe user object (no password) ────
UserSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
