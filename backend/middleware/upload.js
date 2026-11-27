// ============================================================
// FILE UPLOAD MIDDLEWARE
// Handles image uploads using Multer library
// Saves files to the /uploads directory
// Only allows image files up to 5MB
// ============================================================

const multer = require('multer');
const path = require('path');

// Configure storage: where and how to save uploaded files
const storage = multer.diskStorage({
  // Set the destination folder for uploads
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  // Create a unique filename to prevent overwrites
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

// File filter: only allow image file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true); // Accept the file
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed'), false);
  }
};

// Create the multer upload instance with 5MB size limit
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB maximum
  fileFilter: fileFilter
});

module.exports = upload;
