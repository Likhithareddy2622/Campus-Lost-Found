// ============================================================
// STATISTICS CONTROLLER
// Provides public statistics for the home page
// No authentication required
// ============================================================

const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * @desc    Get public portal statistics
 * @route   GET /api/stats
 * @access  Public
 */
const getStats = async (req, res) => {
  try {
    // Run all count queries in parallel for speed
    const [totalItems, recoveredItems, activeClaims, registeredStudents] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ status: 'Recovered' }),
      Claim.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'student' })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalItems,
        recoveredItems,
        activeClaims,
        registeredStudents
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getStats };
