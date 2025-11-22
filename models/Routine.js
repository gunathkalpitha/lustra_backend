const mongoose = require('mongoose');

const RoutineStepSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  product: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
  order: { type: Number, required: true }
}, { _id: false });

const RoutineCompletionSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD format
  completedAt: { type: Date, default: Date.now }
}, { _id: false });

const RoutineSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  type: { type: String, required: true, enum: ['daily', 'weekly', 'monthly'] },
  time: { type: String, required: true },
  steps: [RoutineStepSchema],
  isAIGenerated: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  completions: [RoutineCompletionSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for efficient querying
RoutineSchema.index({ userId: 1, isActive: 1 });
RoutineSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Routine', RoutineSchema);
