// ============================================================
// ADMIN ROUTES
// All routes require authentication + admin role
// GET /api/admin/dashboard       - Dashboard statistics
// GET /api/admin/users           - All users
// GET /api/admin/items           - All items
// GET /api/admin/claims          - All claims
// PUT /api/admin/claims/:id      - Update claim status
// PUT /api/admin/items/:id/status - Update item status
// ============================================================

const express = require('express');
const router = express.Router();
const {
  getDashboard, getUsers, getAllItems,
  getAllClaims, updateClaimStatus, updateItemStatus
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// Apply both middleware to ALL admin routes
router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/items', getAllItems);
router.get('/claims', getAllClaims);
router.put('/claims/:id', updateClaimStatus);
router.put('/items/:id/status', updateItemStatus);

module.exports = router;
