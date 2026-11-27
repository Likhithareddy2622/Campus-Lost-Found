// ============================================================
// AUTHENTICATION ROUTES
// POST /api/auth/register - Register new user
// POST /api/auth/login    - Login user
// POST /api/auth/logout   - Logout user
// GET  /api/auth/me       - Get current user profile
// PUT  /api/auth/profile  - Update user profile
// ============================================================

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, logout, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Validation rules for registration
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('studentId').trim().notEmpty().withMessage('Student ID is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Public routes (no authentication needed)
router.post('/register', registerValidation, register);
router.post('/login', login);

// Protected routes (user must be logged in)
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
