const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get current user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const allowedUpdates = ['name', 'email', 'age', 'gender', 'skinType', 'skinColor', 'profileImage', 'notificationsEnabled', 'darkModeEnabled', 'deviceId'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });
    
    updates.updatedAt = new Date();
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Add a routine
router.post('/routines', authMiddleware, async (req, res) => {
  try {
    const { title, time } = req.body;
    if (!title || !time) return res.status(400).json({ error: 'Missing title or time' });
    
    const routine = {
      id: Date.now().toString(),
      title,
      time,
      isCompleted: false,
      createdAt: new Date()
    };
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { routines: routine }, $set: { updatedAt: new Date() } },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.status(201).json(user.routines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update routine (toggle completion or modify)
router.put('/routines/:routineId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const routine = user.routines.find(r => r.id === req.params.routineId);
    if (!routine) return res.status(404).json({ error: 'Routine not found' });
    
    // Update routine fields
    if (req.body.title !== undefined) routine.title = req.body.title;
    if (req.body.time !== undefined) routine.time = req.body.time;
    if (req.body.isCompleted !== undefined) routine.isCompleted = req.body.isCompleted;
    
    user.updatedAt = new Date();
    await user.save();
    
    res.json(user.routines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete routine
router.delete('/routines/:routineId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        $pull: { routines: { id: req.params.routineId } },
        $set: { updatedAt: new Date() }
      },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.routines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add sleep data
router.post('/sleep', authMiddleware, async (req, res) => {
  try {
    const { date, hours, quality } = req.body;
    if (!date || !hours) return res.status(400).json({ error: 'Missing date or hours' });
    
    const sleepEntry = {
      date: new Date(date),
      hours,
      quality,
      recordedAt: new Date()
    };
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { sleepData: sleepEntry }, $set: { updatedAt: new Date() } },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.status(201).json(user.sleepData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get sleep data (with optional date range filtering)
router.get('/sleep', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('sleepData');
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    let sleepData = user.sleepData;
    
    // Optional: filter by date range
    if (req.query.startDate || req.query.endDate) {
      const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(0);
      const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
      sleepData = sleepData.filter(entry => 
        new Date(entry.date) >= startDate && new Date(entry.date) <= endDate
      );
    }
    
    res.json(sleepData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
