require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const submissionSchema = new mongoose.Schema(
  {
    date: String,
    time: String,
    food: [String],
    dessert: String,
    drink: String,
    activity: [String],
    music: String,
    message: String,
    noAttempts: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: 'itineraries' }
);

const Submission = mongoose.model('Submission', submissionSchema);

app.post('/api/submissions', async (req, res) => {
  try {
    const { date, time, food, dessert, drink, activity, music, message, noAttempts } = req.body;

    const submission = await Submission.create({
      date,
      time,
      food: food || [],
      dessert,
      drink,
      activity: activity || [],
      music,
      message: message || '',
      noAttempts: noAttempts || 0,
    });

    res.status(201).json({ success: true, id: submission._id });
  } catch (err) {
    console.error('Failed to save submission:', err);
    res.status(500).json({ success: false, error: 'Could not save itinerary' });
  }
});

app.get('/api/submissions', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ submittedAt: -1 }).lean();
    res.json(submissions);
  } catch (err) {
    console.error('Failed to fetch submissions:', err);
    res.status(500).json({ error: 'Could not fetch submissions' });
  }
});

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    console.error('\nMongoDB is not configured.\n');
    console.error('1. Copy .env.example to .env:');
    console.error('   cp .env.example .env\n');
    console.error('2. Edit .env and set MONGODB_URI to your Atlas connection string.');
    console.error('   Example: mongodb+srv://user:pass@cluster.mongodb.net/proposal-website\n');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Startup failed:', err);
  process.exit(1);
});
