/**
 * config/db.js
 * MongoDB connection configuration.
 * Used by server.js to establish the database connection.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/unit_conversion_suite', {
      // These options suppress deprecation warnings
      useNewUrlParser    : true,
      useUnifiedTopology : true,
    });
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌  MongoDB Error: ${error.message}`);
    process.exit(1); // Exit if DB connection fails
  }
};

module.exports = connectDB;
