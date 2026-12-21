const mongoose = require('mongoose');

let auth;

async function loadBetterAuth() {
  const { betterAuth } = await import('better-auth');
  const { mongodbAdapter } = await import('better-auth/adapters/mongodb');
  return { betterAuth, mongodbAdapter };
}

async function initAuth() {
  if (auth) return auth;

  if (mongoose.connection.readyState !== 1) {
    throw new Error('MongoDB must be connected before initializing auth');
  }

  const { betterAuth, mongodbAdapter } = await loadBetterAuth();
  const client = mongoose.connection.getClient();
  const db = mongoose.connection.db;

  auth = betterAuth({
    database: mongodbAdapter(db, { client }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 5000}`,
    trustedOrigins: [process.env.CLIENT_ORIGIN || 'http://localhost:5173'],
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        role: {
          type: ['customer', 'admin'],
          required: false,
          defaultValue: 'customer',
          input: false,
        },
      },
    },
  });

  return auth;
}

function getAuth() {
  if (!auth) {
    throw new Error('Auth has not been initialized. Call initAuth() after connecting to MongoDB.');
  }
  return auth;
}

module.exports = {
  initAuth,
  getAuth,
};
