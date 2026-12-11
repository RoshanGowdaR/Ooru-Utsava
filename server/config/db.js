const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 * Uses MONGO_URI from environment variables if set.
 * Falls back to in-memory MongoDB server for instant zero-config local development.
 */
const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    if (process.env.VERCEL) {
      console.warn('⚠️ MONGO_URI is not configured on Vercel; skipping in-memory MongoDB.');
      return null;
    }
    try {
      console.log('⚡ No Atlas MONGO_URI configured, spinning up in-memory MongoDB for local development...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      process.env.MONGO_URI = mongoUri;
      console.log(`📦 In-Memory MongoDB ready at: ${mongoUri}`);
    } catch (err) {
      console.warn('⚠️ In-memory MongoDB failed to initialize:', err.message);
    }
  }

  try {
    const conn = await mongoose.connect(mongoUri || 'mongodb://localhost:27017/ooru-utsava');
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Don't kill process immediately in dev so app can recover or show friendly status
    return null;
  }
};

module.exports = connectDB;

