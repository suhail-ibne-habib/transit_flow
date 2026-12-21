const mongoose = require('mongoose');
const { env } = require('./env');

async function connectDb() {
  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  await mongoose.connect(env.mongodbUri);
  return mongoose.connection;
}

function getDbStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const state = states[mongoose.connection.readyState] || 'unknown';
  return {
    state,
    readyState: mongoose.connection.readyState,
  };
}

module.exports = { connectDb, getDbStatus };
