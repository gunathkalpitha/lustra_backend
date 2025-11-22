const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  age: { type: Number },
  skinType: { type: String }, // e.g., 'oily', 'dry', 'combination', 'sensitive'
  profileImage: { type: String }, // URL or path to profile image
  
  // User preferences and settings
  notificationsEnabled: { type: Boolean, default: true },
  darkModeEnabled: { type: Boolean, default: false },
  
  // Health and wellness data
  routines: [{
    id: String,
    title: String,
    time: String,
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  
  sleepData: [{
    date: { type: Date, required: true },
    hours: { type: Number, required: true },
    quality: { type: String }, // e.g., 'poor', 'fair', 'good', 'excellent'
    recordedAt: { type: Date, default: Date.now }
  }],
  
  // Sensor/device readings reference (stored separately in Reading collection)
  deviceId: { type: String },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
