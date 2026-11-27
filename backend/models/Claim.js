// ============================================================
// CLAIM MODEL
// Stores claims made by students on lost/found items
// Fields: item, claimedBy, description, identifyingDetails,
//         status, reviewedBy, createdAt
// ============================================================

const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  // Reference to the item being claimed
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: [true, 'Item reference is required']
  },
  // Reference to the student making the claim
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Claimant reference is required']
  },
  // Description of why they believe item is theirs
  description: {
    type: String,
    required: [true, 'Please describe why this item is yours'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  // Identifying details to prove ownership
  // (e.g., serial number, marks, stickers)
  identifyingDetails: {
    type: String,
    required: [true, 'Please provide identifying details'],
    maxlength: [500, 'Details cannot exceed 500 characters']
  },
  // Status of the claim review
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  // Admin who reviewed the claim (null if not yet reviewed)
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // When the claim was submitted
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Claim', claimSchema);
