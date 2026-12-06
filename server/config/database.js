const mongoose = require('mongoose');

let listenersRegistered = false;

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Missing MONGODB_URI environment variable');
  }

  if (!listenersRegistered) {
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected to smart_shopping');
    });

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    listenersRegistered = true;
  }

  return mongoose.connect(uri, {
    dbName: 'smart_shopping',
  });
}

module.exports = connectDatabase;