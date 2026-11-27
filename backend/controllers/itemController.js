// ============================================================
// ITEM CONTROLLER
// Handles CRUD operations for lost and found items
// Supports search, filter, sort, and pagination
// ============================================================

const Item = require('../models/Item');
const Claim = require('../models/Claim');
const path = require('path');
const fs = require('fs');

/**
 * @desc    Get all items with search, filter, sort, pagination
 * @route   GET /api/items
 * @access  Public
 * 
 * Query parameters:
 *   search        - keyword search in name/description
 *   category      - filter by category
 *   listingType   - filter Lost or Found
 *   campusBuilding - filter by building
 *   location      - filter by location
 *   status        - filter by status
 *   sort          - 'newest' or 'oldest'
 *   page          - page number (default 1)
 *   limit         - items per page (default 12)
 */
const getItems = async (req, res) => {
  try {
    let query = {};

    // Search by keyword in item name or description (case-insensitive)
    if (req.query.search) {
      query.$or = [
        { itemName: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by listing type (Lost or Found)
    if (req.query.listingType) {
      query.listingType = req.query.listingType;
    }

    // Filter by campus building (case-insensitive partial match)
    if (req.query.campusBuilding) {
      query.campusBuilding = { $regex: req.query.campusBuilding, $options: 'i' };
    }

    // Filter by location
    if (req.query.location) {
      query.location = { $regex: req.query.location, $options: 'i' };
    }

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Determine sort order (default: newest first)
    let sortOption = { createdAt: -1 };
    if (req.query.sort === 'oldest') {
      sortOption = { createdAt: 1 };
    }

    // Pagination calculations
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    // Execute query with populate to get reporter's name
    const items = await Item.find(query)
      .populate('reportedBy', 'name email')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    // Get total count for pagination info
    const total = await Item.countDocuments(query);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      items
    });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching items' });
  }
};

/**
 * @desc    Get single item by ID
 * @route   GET /api/items/:id
 * @access  Public
 */
const getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name email studentId');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.status(200).json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Create a new item report
 * @route   POST /api/items
 * @access  Private (logged in users only)
 */
const createItem = async (req, res) => {
  try {
    // Set the reporter to the currently logged-in user
    req.body.reportedBy = req.user.id;

    // If an image was uploaded via multer, save its filename
    if (req.file) {
      req.body.image = req.file.filename;
    }

    const item = await Item.create(req.body);

    // Populate reporter info before sending response
    await item.populate('reportedBy', 'name email');

    res.status(201).json({ success: true, item });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ success: false, message: 'Server error creating item' });
  }
};

/**
 * @desc    Update an existing item
 * @route   PUT /api/items/:id
 * @access  Private (owner or admin only)
 */
const updateItem = async (req, res) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Authorization: only the owner or admin can update
    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this item'
      });
    }

    // Handle image update: delete old image if new one uploaded
    if (req.file) {
      if (item.image) {
        const oldPath = path.join(__dirname, '../../uploads', item.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      req.body.image = req.file.filename;
    }

    item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('reportedBy', 'name email');

    res.status(200).json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating item' });
  }
};

/**
 * @desc    Delete an item and its associated claims
 * @route   DELETE /api/items/:id
 * @access  Private (owner or admin only)
 */
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Authorization check
    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this item'
      });
    }

    // Delete associated image file from disk
    if (item.image) {
      const imagePath = path.join(__dirname, '../../uploads', item.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    // Delete all claims associated with this item
    await Claim.deleteMany({ item: item._id });

    // Delete the item itself
    await Item.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting item' });
  }
};

module.exports = { getItems, getItem, createItem, updateItem, deleteItem };
