const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

const env = {
  port: Number(required('PORT', '5000')),
  clientOrigin: required('CLIENT_ORIGIN', 'http://localhost:5173'),
  mongodbUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/transit_flow'),
  betterAuthSecret: required('BETTER_AUTH_SECRET', 'dev-only-change-me'),
  betterAuthUrl: required('BETTER_AUTH_URL', 'http://localhost:5000'),
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = { env };
