const mongoose = require('mongoose');
const HttpError = require('./httpError');

/**
 * @param {string} id
 * @param {string} [label]
 */
function requireObjectId(id, label = 'id') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return id;
}

/**
 * Map common Mongoose / Mongo errors to HTTP responses.
 * @param {unknown} err
 * @param {import('express').NextFunction} next
 */
function handleMongoError(err, next) {
  if (err?.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join('; ') || err.message;
    return next(new HttpError(400, message));
  }
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    const label = fields.length ? fields.join(', ') : 'field';
    return next(new HttpError(409, `Duplicate value for ${label}`));
  }
  if (err?.name === 'CastError') {
    return next(new HttpError(400, `Invalid ${err.path || 'id'}`));
  }
  return next(err);
}

module.exports = {
  requireObjectId,
  handleMongoError,
};
