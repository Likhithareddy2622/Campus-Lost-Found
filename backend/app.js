// ============================================================
// EXPRESS APPLICATION SETUP
// Configures Express with middleware, routes, and static files
// ============================================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const app = express();

// ---- Security Middleware ----
// Helmet sets various HTTP headers to protect the app
app.use(helmet({
  contentSecurityPolicy: false,       // Disabled for development
  crossOriginEmbedderPolicy: false
}));

// ---- CORS Configuration ----
// Allows the frontend to communicate with the backend
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5000',
  credentials: true  // Allow cookies to be sent with requests
}));

// ---- Body Parsers ----
// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));
// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ---- Simple Cookie Parser ----
// Parses cookies from request headers without external dependency
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  if (cookieHeader) {
    cookieHeader.split(';').forEach(cookie => {
      const parts = cookie.trim().split('=');
      req.cookies[parts[0]] = parts.slice(1).join('=');
    });
  }
  next();
});

// ---- Static File Serving ----
// Serve frontend HTML, CSS, and JS files
app.use(express.static(path.join(__dirname, '../frontend')));
// Serve uploaded images at /uploads URL path
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ---- API Routes ----
// Each route file handles a specific resource
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/items', require('./routes/itemRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

// ---- Frontend Page Routing ----
// Serve HTML files for frontend navigation
app.get('*', (req, res) => {
  const requestedFile = path.join(__dirname, '../frontend', req.path);
  if (fs.existsSync(requestedFile) && fs.statSync(requestedFile).isFile()) {
    res.sendFile(requestedFile);
  } else {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
  }
});

// ---- Global Error Handler ----
// Catches errors from all routes and middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  // Handle multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size cannot exceed 5MB'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
