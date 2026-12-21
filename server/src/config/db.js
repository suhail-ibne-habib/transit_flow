const dns = require('dns');
const mongoose = require('mongoose');

function prepareDnsForSrv() {
  // Some Windows/router DNS setups refuse Node's querySrv for mongodb+srv.
  dns.setDefaultResultOrder('ipv4first');
  const current = dns.getServers();
  const preferred = ['8.8.8.8', '1.1.1.1'];
  dns.setServers([
    ...preferred,
    ...current.filter((server) => !preferred.includes(server)),
  ]);
}

async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing in .env');
  }

  if (uri.startsWith('mongodb+srv://')) {
    prepareDnsForSrv();
  }

  try {
    await mongoose.connect(uri, { family: 4 });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
}

module.exports = connectDb;
