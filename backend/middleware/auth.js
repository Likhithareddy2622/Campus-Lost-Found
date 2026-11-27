// ============================================================
// AUTHENTICATION MIDDLEWARE
// Verifies JWT tokens and protects routes
// Two functions:
//   protect  - ensures user is logged in
//   adminOnly - ensures user has admin role
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect - Middleware that checks if the user is authenticated
 * It looks for a JWT token in cookies or Authorization header
 * If valid, attaches the user object to req.user
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check for token in cookies (set during login)
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    // 2. Check for token in Authorization header (Bearer token)
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // If no token found, user is not authenticated
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.'
      });
    }

    // Verify the token using our JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user from the token's ID and attach to request
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please log in again.'
      });
    }

    next(); // User is authenticated, continue to route handler
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired token.'
    });
  }
};

/**
 * adminOnly - Middleware that restricts access to admin users
 * Must be used AFTER the protect middleware
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // User is admin, allow access
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
};

module.exports = { protect, adminOnly };
