// ============================================================
// USER MODEL
// Stores registered student and admin information
// Fields: name, email, studentId, password, role, createdAt
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Full name of the student
  name: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  // University email address (must be unique)
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  // Student ID number
  studentId: {
    type: String,
    required: [true, 'Please provide your student ID'],
    unique: true,
    trim: true
  },
  // Hashed password (never stored in plain text)
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false  // Don't return password in queries by default
  },
  // Role-based access: 'student' or 'admin'
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  // Account creation timestamp
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// MIDDLEWARE: Hash password before saving to database
// This runs automatically before every save() call
userSchema.pre('save', async function(next) {
  // Only hash if password was modified (not on every save)
  if (!this.isModified('password')) return next();
  
  // Generate a salt (random string) and hash the password with it
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// METHOD: Compare entered password with stored hashed password
// Used during login to verify credentials
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
