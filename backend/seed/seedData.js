// ============================================================
// DATABASE SEED SCRIPT
// Creates sample data for testing the application
// Run with: npm run seed
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

// Sample users (passwords will be hashed automatically by the model)
const sampleUsers = [
  {
    name: 'Admin User',
    email: process.env.ADMIN_EMAIL || 'admin@sairam.edu.in',
    studentId: 'ADMIN001',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'admin'
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul.sharma@sairam.edu.in',
    studentId: 'SAI2024001',
    password: 'student123',
    role: 'student'
  },
  {
    name: 'Priya Patel',
    email: 'priya.patel@sairam.edu.in',
    studentId: 'SAI2024002',
    password: 'student123',
    role: 'student'
  },
  {
    name: 'Arjun Reddy',
    email: 'arjun.reddy@sairam.edu.in',
    studentId: 'SAI2024003',
    password: 'student123',
    role: 'student'
  },
  {
    name: 'Sneha Gupta',
    email: 'sneha.gupta@sairam.edu.in',
    studentId: 'SAI2024004',
    password: 'student123',
    role: 'student'
  }
];

// Sample items (10 realistic records)
const getSampleItems = (userIds) => [
  {
    itemName: 'Black HP Laptop',
    category: 'Electronics',
    description: 'HP Pavilion laptop with black cover. Has a small scratch on the top lid. 15.6 inch screen. Last seen in the library reading section near window seats.',
    listingType: 'Lost',
    location: 'Second Floor Reading Area',
    campusBuilding: 'Library',
    itemDate: new Date('2024-11-20'),
    contactInfo: 'rahul.sharma@sairam.edu.in / 9876543210',
    reportedBy: userIds[1], // Rahul
    status: 'Active'
  },
  {
    itemName: 'Blue Water Bottle',
    category: 'Water Bottles',
    description: 'Milton blue water bottle, 1 liter capacity with a dent on the bottom. Has a sticker of a smiley face on the side.',
    listingType: 'Found',
    location: 'Near the vending machine',
    campusBuilding: 'Block A',
    itemDate: new Date('2024-11-19'),
    contactInfo: 'priya.patel@sairam.edu.in',
    reportedBy: userIds[2], // Priya
    status: 'Active'
  },
  {
    itemName: 'Student ID Card - Vikram Kumar',
    category: 'ID Cards',
    description: 'Sai University student ID card found near the reception. Name on card: Vikram Kumar, Student ID clearly visible. Card is in good condition.',
    listingType: 'Found',
    location: 'Reception desk area',
    campusBuilding: 'Main Building',
    itemDate: new Date('2024-11-18'),
    contactInfo: 'arjun.reddy@sairam.edu.in',
    reportedBy: userIds[3], // Arjun
    status: 'Active'
  },
  {
    itemName: 'Mathematics Notebook',
    category: 'Books and Stationery',
    description: 'A4 size spiral notebook with Engineering Mathematics notes. Has "Semester 3" written on the cover. Contains handwritten notes and some printed worksheets.',
    listingType: 'Found',
    location: 'Classroom 204, back bench',
    campusBuilding: 'Block B',
    itemDate: new Date('2024-11-17'),
    contactInfo: 'sneha.gupta@sairam.edu.in',
    reportedBy: userIds[4], // Sneha
    status: 'Active'
  },
  {
    itemName: 'Black Backpack',
    category: 'Bags',
    description: 'Wildcraft black backpack with one main compartment and two side pockets. Contains some notebooks and a calculator. Left behind after lunch.',
    listingType: 'Lost',
    location: 'Table near entrance',
    campusBuilding: 'Cafeteria',
    itemDate: new Date('2024-11-16'),
    contactInfo: 'rahul.sharma@sairam.edu.in / 9876543210',
    reportedBy: userIds[1], // Rahul
    status: 'Active'
  },
  {
    itemName: 'Wireless Earbuds (boAt)',
    category: 'Electronics',
    description: 'boAt Airdopes 141 wireless earbuds in black color with charging case. Found on the desk near computer #12 in the lab.',
    listingType: 'Found',
    location: 'Computer #12 desk',
    campusBuilding: 'Computer Lab',
    itemDate: new Date('2024-11-15'),
    contactInfo: 'priya.patel@sairam.edu.in',
    reportedBy: userIds[2], // Priya
    status: 'Active'
  },
  {
    itemName: 'Silver Wrist Watch',
    category: 'Accessories',
    description: 'Titan silver analog watch with leather strap. Lost during the inter-department cricket match. The watch has a small engraving on the back.',
    listingType: 'Lost',
    location: 'Near the cricket pitch',
    campusBuilding: 'Sports Ground',
    itemDate: new Date('2024-11-14'),
    contactInfo: 'arjun.reddy@sairam.edu.in / 8765432109',
    reportedBy: userIds[3], // Arjun
    status: 'Active'
  },
  {
    itemName: 'Blue Pen Box with Pens',
    category: 'Books and Stationery',
    description: 'Transparent blue pen box containing 3 black pens, 2 blue pens, a mechanical pencil, and an eraser. Found on the floor near bookshelf.',
    listingType: 'Found',
    location: 'Near bookshelf section B',
    campusBuilding: 'Library',
    itemDate: new Date('2024-11-13'),
    contactInfo: 'sneha.gupta@sairam.edu.in',
    reportedBy: userIds[4], // Sneha
    status: 'Recovered'
  },
  {
    itemName: 'House Keys with Red Keychain',
    category: 'Keys',
    description: 'Set of 3 keys on a red keychain with a small teddy bear charm. Found near the two-wheeler parking area entrance.',
    listingType: 'Lost',
    location: 'Two-wheeler parking entrance',
    campusBuilding: 'Parking Area',
    itemDate: new Date('2024-11-12'),
    contactInfo: 'rahul.sharma@sairam.edu.in',
    reportedBy: userIds[1], // Rahul
    status: 'Active'
  },
  {
    itemName: 'Grey Hoodie (Allen Solly)',
    category: 'Clothing',
    description: 'Allen Solly grey hoodie, size M. Left on the seat after the cultural event. Has a small logo on the chest.',
    listingType: 'Found',
    location: 'Row 5, Seat 12',
    campusBuilding: 'Auditorium',
    itemDate: new Date('2024-11-11'),
    contactInfo: 'arjun.reddy@sairam.edu.in',
    reportedBy: userIds[3], // Arjun
    status: 'Active'
  },
  {
    itemName: 'USB-C Charging Cable',
    category: 'Electronics',
    description: 'White USB-C fast charging cable, approximately 1 meter long. Found plugged into the wall socket in the corridor.',
    listingType: 'Found',
    location: 'Corridor near Room 301',
    campusBuilding: 'Block C',
    itemDate: new Date('2024-11-10'),
    contactInfo: 'sneha.gupta@sairam.edu.in',
    reportedBy: userIds[4], // Sneha
    status: 'Active'
  },
  {
    itemName: 'Prescription Glasses',
    category: 'Accessories',
    description: 'Black frame prescription glasses in a brown leather case. The case has the brand name "Lenskart" on it. Found on the bench outside admin office.',
    listingType: 'Found',
    location: 'Bench outside main office',
    campusBuilding: 'Admin Block',
    itemDate: new Date('2024-11-09'),
    contactInfo: 'priya.patel@sairam.edu.in',
    reportedBy: userIds[2], // Priya
    status: 'Active'
  }
];

// Sample claims
const getSampleClaims = (userIds, itemIds) => [
  {
    item: itemIds[0], // Black HP Laptop
    claimedBy: userIds[2], // Priya claims Rahul's laptop
    description: 'This is my HP Pavilion laptop. I left it in the library while I went to the cafeteria for lunch.',
    identifyingDetails: 'Serial number starts with 5CG, has a sticker of my college club on the bottom. Desktop wallpaper is a sunset photo.',
    status: 'Pending'
  },
  {
    item: itemIds[4], // Black Backpack
    claimedBy: userIds[3], // Arjun claims the backpack
    description: 'This looks like my backpack. I was at the cafeteria around the same time it was reported lost.',
    identifyingDetails: 'Has a name tag inside with initials "A.R." and the front pocket has a small tear.',
    status: 'Pending'
  },
  {
    item: itemIds[7], // Blue Pen Box (Recovered)
    claimedBy: userIds[1], // Rahul claimed (approved)
    description: 'That is my pen box. I lost it while studying in the library last week.',
    identifyingDetails: 'The mechanical pencil is a Faber-Castell 0.7mm and there is a small chip on the box corner.',
    status: 'Approved',
    reviewedBy: userIds[0] // Admin
  }
];

// Main seed function
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Item.deleteMany({});
    await Claim.deleteMany({});

    // Create users (passwords are hashed by the model's pre-save hook)
    console.log('Creating users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`  Created user: ${user.name} (${user.role})`);
    }

    const userIds = createdUsers.map(u => u._id);

    // Create items
    console.log('Creating items...');
    const sampleItems = getSampleItems(userIds);
    const createdItems = await Item.insertMany(sampleItems);
    console.log(`  Created ${createdItems.length} items`);

    const itemIds = createdItems.map(i => i._id);

    // Create claims
    console.log('Creating claims...');
    const sampleClaims = getSampleClaims(userIds, itemIds);
    const createdClaims = await Claim.insertMany(sampleClaims);
    console.log(`  Created ${createdClaims.length} claims`);

    console.log('\n=========================================');
    console.log('  Database seeded successfully!');
    console.log('=========================================');
    console.log('\nTest Accounts:');
    console.log('  Admin:   admin@sairam.edu.in / Admin@123456');
    console.log('  Student: rahul.sharma@sairam.edu.in / student123');
    console.log('  Student: priya.patel@sairam.edu.in / student123');
    console.log('  Student: arjun.reddy@sairam.edu.in / student123');
    console.log('  Student: sneha.gupta@sairam.edu.in / student123');
    console.log('=========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

// Run the seed script
seedDatabase();
