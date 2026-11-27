// ============================================================
// HELPER UTILITIES
// Common helper functions used across the application
// ============================================================

const jwt = require('jsonwebtoken');

/**
 * generateToken - Creates a JWT token for a user
 * @param {String} userId - The MongoDB ObjectId of the user
 * @returns {String} JWT token string
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },                           // Payload: user ID
    process.env.JWT_SECRET,                    // Secret key from .env
    { expiresIn: process.env.JWT_EXPIRE || '7d' }  // Expiration time
  );
};

/**
 * sendTokenResponse - Sends JWT token as cookie and in response body
 * This is called after successful login or registration
 * @param {Object} user - Mongoose user document
 * @param {Number} statusCode - HTTP status code (200 or 201)
 * @param {Object} res - Express response object
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  // Cookie settings for security
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,       // Cookie can't be accessed by client JavaScript
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'lax'       // CSRF protection
  };

  // Set the cookie AND send the token in the JSON response
  res.status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        role: user.role
      }
    });
};

module.exports = { generateToken, sendTokenResponse };
