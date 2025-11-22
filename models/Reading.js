const mongoose = require('mongoose');

const ReadingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sensorType: { type: String, required: true },
  value: { type: Number, required: true },
  unit: { type: String },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

// Index for faster queries by user and sensor type
ReadingSchema.index({ userId: 1, sensorType: 1, timestamp: -1 });

module.exports = mongoose.model('Reading', ReadingSchema);
