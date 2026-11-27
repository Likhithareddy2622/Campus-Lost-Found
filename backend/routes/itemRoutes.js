// ============================================================
// ITEM ROUTES
// GET    /api/items     - Get all items (search/filter)
// GET    /api/items/:id - Get single item
// POST   /api/items     - Create new item (auth required)
// PUT    /api/items/:id - Update item (owner/admin)
// DELETE /api/items/:id - Delete item (owner/admin)
// ============================================================

const express = require('express');
const router = express.Router();
const { getItems, getItem, createItem, updateItem, deleteItem } = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes - anyone can browse and view items
router.get('/', getItems);
router.get('/:id', getItem);

// Protected routes - must be logged in
router.post('/', protect, upload.single('image'), createItem);
router.put('/:id', protect, upload.single('image'), updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
