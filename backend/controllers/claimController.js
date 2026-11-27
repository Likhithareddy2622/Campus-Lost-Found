// ============================================================
// CLAIM CONTROLLER
// Handles claim submission, retrieval, and tracking
// ============================================================

const Claim = require('../models/Claim');
const Item = require('../models/Item');

/**
 * @desc    Submit a new claim on an item
 * @route   POST /api/claims
 * @access  Private
 */
const createClaim = async (req, res) => {
  try {
    const { itemId, description, identifyingDetails } = req.body;

    // Validate required fields
    if (!itemId || !description || !identifyingDetails) {
      return res.status(400).json({
        success: false,
        message: 'Please provide itemId, description, and identifying details'
      });
    }

    // Find the item being claimed
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // RULE: Prevent users from claiming their own items
    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot claim your own item'
      });
    }

    // Check if user already has a pending claim on this item
    const existingClaim = await Claim.findOne({
      item: itemId,
      claimedBy: req.user.id,
      status: 'Pending'
    });
    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending claim on this item'
      });
    }

    // Create the claim in the database
    const claim = await Claim.create({
      item: itemId,
      claimedBy: req.user.id,
      description,
      identifyingDetails
    });

    // Populate references for the response
    await claim.populate([
      { path: 'item', select: 'itemName listingType' },
      { path: 'claimedBy', select: 'name email' }
    ]);

    res.status(201).json({ success: true, claim });
  } catch (error) {
    console.error('Create claim error:', error);
    res.status(500).json({ success: false, message: 'Server error creating claim' });
  }
};

/**
 * @desc    Get current user's claims
 * @route   GET /api/claims/my
 * @access  Private
 */
const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimedBy: req.user.id })
      .populate('item', 'itemName listingType category status image campusBuilding')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: claims.length, claims });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Get single claim details
 * @route   GET /api/claims/:id
 * @access  Private (claimant or admin)
 */
const getClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('item')
      .populate('claimedBy', 'name email studentId')
      .populate('reviewedBy', 'name');

    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    // Authorization: only the claimant or admin can view
    if (claim.claimedBy._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, claim });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createClaim, getMyClaims, getClaim };
