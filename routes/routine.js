const express = require('express');
const router = express.Router();
const Routine = require('../models/Routine');
const authMiddleware = require('../middleware/auth');

// Get all routines for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.user.id, isActive: true })
      .sort({ createdAt: -1 });
    res.json(routines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new routine
router.post('/', authMiddleware, async (req, res) => {
  try {
    const routine = new Routine({
      ...req.body,
      userId: req.user.id,
      id: req.body.id || Date.now().toString(),
    });
    await routine.save();
    res.status(201).json(routine);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update routine
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const routine = await Routine.findOneAndUpdate(
      { id: req.params.id, userId: req.user.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }
    res.json(routine);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete routine (soft delete)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const routine = await Routine.findOneAndUpdate(
      { id: req.params.id, userId: req.user.id },
      { isActive: false, updatedAt: new Date() },
      { new: true }
    );
    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }
    res.json({ success: true, message: 'Routine deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark routine as completed for today
router.post('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { completed } = req.body;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    const routine = await Routine.findOne({ id: req.params.id, userId: req.user.id });
    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    // Remove existing completion for today
    routine.completions = routine.completions.filter(c => c.date !== today);
    
    // Add new completion if marked as completed
    if (completed) {
      routine.completions.push({ date: today });
    }
    
    routine.updatedAt = new Date();
    await routine.save();
    
    res.json({ success: true, completed, date: today });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get routine completion status for today
router.get('/:id/completion', authMiddleware, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const routine = await Routine.findOne({ id: req.params.id, userId: req.user.id });
    
    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }
    
    const isCompleted = routine.completions.some(c => c.date === today);
    res.json({ completed: isCompleted, date: today });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
