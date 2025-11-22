const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

async function createTestUser() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    // Check if test user already exists
    const existing = await User.findOne({ email: 'test@lustra.com' });
    if (existing) {
      console.log('Test user already exists');
      console.log('Email: test@lustra.com');
      console.log('Password: test123');
      console.log('User ID:', existing._id);
      process.exit(0);
    }

    // Create test user
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('test123', salt);
    
    const testUser = new User({
      name: 'Test User',
      email: 'test@lustra.com',
      passwordHash,
      age: 25,
      gender: 'Female',
      skinType: 'Combination',
      skinColor: 'Medium',
      notificationsEnabled: true,
      darkModeEnabled: false,
    });

    await testUser.save();
    console.log('✓ Test user created successfully!');
    console.log('Email: test@lustra.com');
    console.log('Password: test123');
    console.log('User ID:', testUser._id);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestUser();
