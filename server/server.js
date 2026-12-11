const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB and auto-seed if empty
connectDB().then(async (conn) => {
  if (conn) {
    try {
      const Event = require('./models/Event');
      const count = await Event.countDocuments();
      if (count === 0) {
        console.log('🌱 Database is empty, auto-seeding initial data...');
        const seedData = require('./seed');
        await seedData();
      }
    } catch (e) {
      console.warn('⚠️ Auto-seed check notice:', e.message);
    }
  }
});

const app = express();

// --------------- MIDDLEWARE ---------------

// Enable CORS for the React client (supports Vercel same-origin / preview URLs & local dev)
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null,
  'http://localhost:5173',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// Parse JSON request bodies (limit 10mb for image data)
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// --------------- ROUTES ---------------

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Ooru Utsava API is running 🎉', timestamp: new Date().toISOString() });
});

// Auth routes
app.use('/api/auth', require('./routes/auth'));

// Event routes
app.use('/api/events', require('./routes/events'));

// Festival routes
app.use('/api/festivals', require('./routes/festivals'));

// Category routes
app.use('/api/categories', require('./routes/categories'));

// Ward routes
app.use('/api/wards', require('./routes/wards'));

// RSVP routes
app.use('/api/rsvps', require('./routes/rsvps'));

// Saved events routes
app.use('/api/saved', require('./routes/saved'));

// Admin routes
app.use('/api/admin', require('./routes/admin'));

// --------------- ERROR HANDLING ---------------

// Global error handler (must be after routes)
app.use(errorHandler);

// Handle 404 for undefined routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// --------------- START SERVER ---------------

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Ooru Utsava server running on port ${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
  });
}

module.exports = app;
