// ============================================================
// ITEM MODEL
// Stores lost and found item reports
// Fields: itemName, category, description, listingType,
//         location, campusBuilding, itemDate, image,
//         contactInfo, reportedBy, status, createdAt
// ============================================================

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  // Name/title of the item (e.g., "Black HP Laptop")
  itemName: {
    type: String,
    required: [true, 'Please provide the item name'],
    trim: true,
    maxlength: [200, 'Item name cannot exceed 200 characters']
  },
  // Category for filtering
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Electronics', 'Books and Stationery', 'Bags', 'ID Cards',
           'Clothing', 'Accessories', 'Water Bottles', 'Keys', 'Other']
  },
  // Detailed description of the item
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  // Whether item is Lost or Found
  listingType: {
    type: String,
    required: [true, 'Please specify if item is Lost or Found'],
    enum: ['Lost', 'Found']
  },
  // Specific location where item was lost/found
  location: {
    type: String,
    required: [true, 'Please provide the location'],
    trim: true
  },
  // Campus building name for filtering
  campusBuilding: {
    type: String,
    required: [true, 'Please specify the campus building'],
    trim: true
  },
  // Date when item was lost or found
  itemDate: {
    type: Date,
    required: [true, 'Please provide the date']
  },
  // Optional uploaded image filename
  image: {
    type: String,
    default: null
  },
  // How to contact the reporter
  contactInfo: {
    type: String,
    required: [true, 'Please provide contact information'],
    trim: true
  },
  // Reference to the User who reported this item
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Current status of the item report
  status: {
    type: String,
    enum: ['Active', 'Claimed', 'Recovered', 'Closed'],
    default: 'Active'
  },
  // When the report was created
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// TEXT INDEX: Enables text search on itemName and description
itemSchema.index({ itemName: 'text', description: 'text' });

module.exports = mongoose.model('Item', itemSchema);