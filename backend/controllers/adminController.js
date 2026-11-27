// ============================================================
// ADMIN CONTROLLER
// Handles admin dashboard stats, user/item/claim management
// All routes require admin role authorization
// ============================================================

const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboard = async (req, res) => {
  try {
    // Run all count queries in parallel for performance
    const [totalUsers, totalLost, totalFound, totalRecovered,
           pendingClaims, approvedClaims, rejectedClaims] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Item.countDocuments({ listingType: 'Lost' }),
      Item.countDocuments({ listingType: 'Found' }),
      Item.countDocuments({ status: 'Recovered' }),
      Claim.countDocuments({ status: 'Pending' }),
      Claim.countDocuments({ status: 'Approved' }),
      Claim.countDocuments({ status: 'Rejected' })
    ]);

    // Get monthly item reports for chart data (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await Item.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' },
            type: '$listingType'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalLost,
        totalFound,
        totalRecovered,
        pendingClaims,
        approvedClaims,
        rejectedClaims,
        totalItems: totalLost + totalFound
      },
      monthlyData
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Get all registered users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Get all items (admin view with full details)
 * @route   GET /api/admin/items
 * @access  Private/Admin
 */
const getAllItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email studentId')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Get all claims (admin view)
 * @route   GET /api/admin/claims
 * @access  Private/Admin
 */
const getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'itemName listingType category status')
      .populate('claimedBy', 'name email studentId')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: claims.length, claims });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Update claim status (approve or reject)
 * @route   PUT /api/admin/claims/:id
 * @access  Private/Admin
 * 
 * When a claim is approved:
 *   1. The claim status is set to 'Approved'
 *   2. The item status changes to 'Recovered'
 *   3. All other pending claims on the same item are rejected
 */
const updateClaimStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Validate status value
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected'
      });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    // Update claim status and record the reviewing admin
    claim.status = status;
    claim.reviewedBy = req.user.id;
    await claim.save();

    // If approved, update item and reject other claims
    if (status === 'Approved') {
      await Item.findByIdAndUpdate(claim.item, { status: 'Recovered' });
      // Auto-reject all other pending claims on this item
      await Claim.updateMany(
        { item: claim.item, _id: { $ne: claim._id }, status: 'Pending' },
        { status: 'Rejected', reviewedBy: req.user.id }
      );
    }

    // Populate references for response
    await claim.populate([
      { path: 'item', select: 'itemName listingType' },
      { path: 'claimedBy', select: 'name email' },
      { path: 'reviewedBy', select: 'name' }
    ]);

    res.status(200).json({ success: true, claim });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Update item status (admin can change any item's status)
 * @route   PUT /api/admin/items/:id/status
 * @access  Private/Admin
 */
const updateItemStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Active', 'Claimed', 'Recovered', 'Closed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name email');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.status(200).json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getDashboard, getUsers, getAllItems,
  getAllClaims, updateClaimStatus, updateItemStatus
};
