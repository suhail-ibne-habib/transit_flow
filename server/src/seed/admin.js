const mongoose = require('mongoose');
const { getAuth } = require('../auth');

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@transitflow.local';
  const password = process.env.ADMIN_PASSWORD || 'Admin12345!';
  const name = process.env.ADMIN_NAME || 'Transit Admin';

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB database handle is not available');
  }

  const users = db.collection('user');
  const existing = await users.findOne({ email });

  if (existing) {
    if (existing.role !== 'admin') {
      await users.updateOne({ _id: existing._id }, { $set: { role: 'admin' } });
      console.log(`Updated existing user to admin: ${email}`);
    } else {
      console.log(`Admin user ready: ${email}`);
    }
    return;
  }

  const auth = getAuth();
  await auth.api.signUpEmail({
    body: {
      email,
      password,
      name,
    },
  });

  await users.updateOne({ email }, { $set: { role: 'admin' } });
  console.log(`Seeded admin user: ${email}`);
}

module.exports = seedAdmin;
