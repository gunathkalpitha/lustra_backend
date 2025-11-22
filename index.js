require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Reading = require('./models/Reading');
const Routine = require('./models/Routine');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const authMiddleware = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

const mongoUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lustra';

// MongoDB Atlas connection with improved options
mongoose.connect(mongoUrl)
  .then(() => {
    console.log('✓ Connected to MongoDB Atlas');
    console.log('Database:', mongoose.connection.name);
  })
  .catch(err => {
    console.error('✗ MongoDB connection error:', err.message);
    process.exit(1);
  });

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

app.get('/', (req, res) => res.json({ ok: true, msg: 'Lustra backend API', version: '1.0.0' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/routines', require('./routes/routine'));

// Sensor readings routes (protected)
// Create a reading
app.post('/api/readings', authMiddleware, async (req, res) => {
  try {
    const reading = new Reading({
      ...req.body,
      userId: req.user.id // Associate reading with authenticated user
    });
    await reading.save();
    res.status(201).json(reading);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get latest readings (optionally filter by sensorType)
app.get('/api/readings', authMiddleware, async (req, res) => {
  try {
    const { sensorType, limit } = req.query;
    const q = sensorType ? { sensorType, userId: req.user.id } : { userId: req.user.id };
    const items = await Reading.find(q).sort({ timestamp: -1 }).limit(parseInt(limit || '100'));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single reading
app.get('/api/readings/:id', authMiddleware, async (req, res) => {
  try {
    const item = await Reading.findOne({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete reading
app.delete('/api/readings/:id', authMiddleware, async (req, res) => {
  try {
    const result = await Reading.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!result) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`\n Lustra API Server running on port ${port}`);
  console.log(` Local: http://localhost:${port}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
