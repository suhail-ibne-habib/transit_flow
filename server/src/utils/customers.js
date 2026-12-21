const crypto = require('crypto');
const mongoose = require('mongoose');
const { getAuth } = require('../auth');
const HttpError = require('./httpError');

const WALKIN_EMAIL_DOMAIN = 'transitflow.local';

/**
 * Normalize phone for storage / lookup (trim, drop common separators).
 * @param {unknown} phone
 * @returns {string}
 */
function normalizePhone(phone) {
  return String(phone ?? '')
    .trim()
    .replace(/[\s\-().]/g, '');
}

/**
 * Digits-only form used in synthetic walk-in emails.
 * @param {string} phone
 */
function phoneDigits(phone) {
  return normalizePhone(phone).replace(/\D/g, '');
}

function isWalkInEmail(email) {
  return String(email || '')
    .toLowerCase()
    .endsWith(`@${WALKIN_EMAIL_DOMAIN}`);
}

function walkInEmailForPhone(phone) {
  const digits = phoneDigits(phone);
  if (!digits) {
    throw new HttpError(400, 'phone is required to create a walk-in customer');
  }
  return `walkin.${digits}@${WALKIN_EMAIL_DOMAIN}`;
}

function usersCollection() {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB database handle is not available');
  }
  return db.collection('user');
}

function userIdString(user) {
  if (!user) return null;
  if (user.id) return String(user.id);
  if (user._id) {
    return typeof user._id.toHexString === 'function'
      ? user._id.toHexString()
      : String(user._id);
  }
  return null;
}

/**
 * Find an existing customer by email and/or phone, or create a lightweight
 * customer account (phone required; email optional → synthetic walk-in email).
 *
 * @param {{ email?: string, phone: string, name: string }} params
 * @returns {Promise<{ user: object, created: boolean, userId: string }>}
 */
async function findOrCreateCustomer({ email, phone, name }) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    throw new HttpError(400, 'phone is required');
  }
  if (typeof name !== 'string' || !name.trim()) {
    throw new HttpError(400, 'name is required');
  }

  const normalizedEmail =
    email != null && String(email).trim() !== ''
      ? String(email).trim().toLowerCase()
      : null;

  if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new HttpError(400, 'email is invalid');
  }

  const users = usersCollection();
  let user = null;

  // Prefer email match when provided; otherwise match by phone.
  if (normalizedEmail) {
    user = await users.findOne({ email: normalizedEmail });
  }
  if (!user) {
    user = await users.findOne({ phone: normalizedPhone });
  }

  if (user) {
    const updates = {};
    if (!user.phone) {
      updates.phone = normalizedPhone;
    }
    // If they previously got a walk-in synthetic email and now provide a real one, upgrade it.
    if (
      normalizedEmail &&
      isWalkInEmail(user.email) &&
      user.email !== normalizedEmail
    ) {
      const clash = await users.findOne({ email: normalizedEmail });
      if (!clash) {
        updates.email = normalizedEmail;
      }
    }
    if (Object.keys(updates).length > 0) {
      await users.updateOne({ _id: user._id }, { $set: updates });
      user = { ...user, ...updates };
    }

    const userId = userIdString(user);
    return { user: { ...user, id: userId }, created: false, userId };
  }

  const accountEmail = normalizedEmail || walkInEmailForPhone(normalizedPhone);
  const password = crypto.randomBytes(32).toString('base64url');
  const auth = getAuth();

  try {
    const result = await auth.api.signUpEmail({
      body: {
        email: accountEmail,
        password,
        name: name.trim(),
        phone: normalizedPhone,
      },
    });

    const createdUser = result.user;
    const userId = userIdString(createdUser);
    return { user: createdUser, created: true, userId };
  } catch (err) {
    // Race: another request created the same email/phone — re-resolve.
    const again =
      (normalizedEmail && (await users.findOne({ email: normalizedEmail }))) ||
      (await users.findOne({ phone: normalizedPhone })) ||
      (await users.findOne({ email: accountEmail }));

    if (again) {
      const userId = userIdString(again);
      return { user: { ...again, id: userId }, created: false, userId };
    }

    const message =
      err?.body?.message ||
      err?.message ||
      'Could not create customer account';
    throw new HttpError(400, message);
  }
}

/**
 * Load a slim user projection for admin booking views.
 * @param {string|import('mongoose').Types.ObjectId} userId
 */
async function getUserSummary(userId) {
  if (!userId) return null;
  const users = usersCollection();
  let _id = userId;
  if (
    typeof userId === 'string' &&
    mongoose.Types.ObjectId.isValid(userId)
  ) {
    _id = new mongoose.Types.ObjectId(userId);
  }
  const doc = await users.findOne(
    { _id },
    { projection: { name: 1, email: 1, phone: 1, role: 1 } },
  );
  if (!doc) return null;
  return {
    id: userIdString(doc),
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? null,
    role: doc.role ?? 'customer',
  };
}

module.exports = {
  normalizePhone,
  findOrCreateCustomer,
  getUserSummary,
};
