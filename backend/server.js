// ============================================================
// SERVER ENTRY POINT
// Loads environment variables, connects to MongoDB,
// and starts the Express server
// ============================================================

// Load environment variables from .env file
// This MUST be the first line before importing anything else
const path = require('path');

require('dotenv').config({
  path: path.join(__dirname, '.env')
});

const app = require('./app');
const connectDB = require('./config/db');

// Connect to MongoDB database
connectDB();

// Start the HTTP server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  =========================================
    Campus Connect - Lost & Found Portal
    Server running on port ${PORT}
    Mode: ${process.env.NODE_ENV || 'development'}
    URL: http://localhost:${PORT}
  =========================================
  `);
});
