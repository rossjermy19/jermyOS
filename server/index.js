import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Entry, Family } from './models.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) || '*'
}));
app.use(express.json());

// --- Scoring ---
const POINTS = {
  food:       { red: 0, amber: 2, green: 6 },
  movement:   { red: 0, amber: 1, green: 3 },
  connection: { red: 0, amber: 1, green: 3 },
  sleep:      { red: 0, amber: 1, green: 3 }
};

function calculateScore(entry) {
  let total = 0;
  for (const key of Object.keys(POINTS)) {
    if (entry[key]) total += POINTS[key][entry[key]] || 0;
  }
  return total;
}

// --- Helpers ---
function normaliseCode(code) {
  if (!code) return null;
  return String(code).toLowerCase().trim();
}

// --- Routes ---

app.get('/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Get or create family by code
app.post('/api/family/init', async (req, res) => {
  try {
    const code = normaliseCode(req.body.code);
    if (!code || code.length < 3) {
      return res.status(400).json({ error: 'Family code must be at least 3 characters' });
    }
    let family = await Family.findOne({ code });
    if (!family) family = await Family.create({ code });
    res.json(family);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Update family settings (phase, reward, target)
app.patch('/api/family/:code', async (req, res) => {
  try {
    const code = normaliseCode(req.params.code);
    const updates = {};
    if (req.body.phase !== undefined) updates.phase = req.body.phase;
    if (req.body.currentReward !== undefined) updates.currentReward = req.body.currentReward;
    if (req.body.weeklyTarget !== undefined) updates.weeklyTarget = req.body.weeklyTarget;
    const family = await Family.findOneAndUpdate({ code }, updates, { new: true, upsert: true });
    res.json(family);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Upsert an entry (for one user, one date)
// If `together: true` is sent, the entry is mirrored to the partner.
app.post('/api/entries', async (req, res) => {
  try {
    const code = normaliseCode(req.body.familyCode);
    const { user, date, food, movement, connection, sleep, together, notes } = req.body;

    if (!code || !user || !date) {
      return res.status(400).json({ error: 'familyCode, user, and date required' });
    }
    if (!['ross', 'nadine'].includes(user)) {
      return res.status(400).json({ error: 'user must be ross or nadine' });
    }

    const data = { food, movement, connection, sleep, together: !!together, notes: notes || '' };
    data.score = calculateScore(data);

    const primary = await Entry.findOneAndUpdate(
      { familyCode: code, user, date },
      { familyCode: code, user, date, ...data },
      { new: true, upsert: true }
    );

    let mirrored = null;
    if (together) {
      const partner = user === 'ross' ? 'nadine' : 'ross';
      mirrored = await Entry.findOneAndUpdate(
        { familyCode: code, user: partner, date },
        { familyCode: code, user: partner, date, ...data },
        { new: true, upsert: true }
      );
    }

    res.json({ entry: primary, mirrored });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get entries for a date range (defaults: last 14 days)
app.get('/api/entries', async (req, res) => {
  try {
    const code = normaliseCode(req.query.familyCode);
    if (!code) return res.status(400).json({ error: 'familyCode required' });

    const today = new Date();
    const defaultStart = new Date(today);
    defaultStart.setDate(today.getDate() - 14);

    const from = req.query.from || defaultStart.toISOString().slice(0, 10);
    const to = req.query.to || today.toISOString().slice(0, 10);

    const entries = await Entry.find({
      familyCode: code,
      date: { $gte: from, $lte: to }
    }).sort({ date: 1, user: 1 });

    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get a single user's entry for a specific date
app.get('/api/entries/:user/:date', async (req, res) => {
  try {
    const code = normaliseCode(req.query.familyCode);
    const { user, date } = req.params;
    if (!code) return res.status(400).json({ error: 'familyCode required' });

    const entry = await Entry.findOne({ familyCode: code, user, date });
    res.json(entry || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Delete an entry (rare but useful)
app.delete('/api/entries/:user/:date', async (req, res) => {
  try {
    const code = normaliseCode(req.query.familyCode);
    const { user, date } = req.params;
    await Entry.deleteOne({ familyCode: code, user, date });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Start ---
async function start() {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('MONGODB_URI not set');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Jermy Family OS API on :${PORT}`));
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();
