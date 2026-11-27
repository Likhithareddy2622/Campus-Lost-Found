// ============================================================
// CLAIM ROUTES
// POST /api/claims     - Submit a new claim
// GET  /api/claims/my  - Get user's claims
// GET  /api/claims/:id - Get single claim details
// ============================================================

const express = require('express');
const router = express.Router();
const { createClaim, getMyClaims, getClaim } = require('../controllers/claimController');
const { protect } = require('../middleware/auth');

// All claim routes require authentication
router.post('/', protect, createClaim);
router.get('/my', protect, getMyClaims);
router.get('/:id', protect, getClaim);

module.exports = router;
