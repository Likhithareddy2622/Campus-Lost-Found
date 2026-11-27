// ============================================================
// DATABASE CONFIGURATION
// Connects to MongoDB using Mongoose ODM
// ============================================================

const mongoose = require('mongoose');

/**
 * connectDB - Establishes connection to MongoDB
 * Uses the MONGODB_URI from environment variables
 * Exits the process if connection fails
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
