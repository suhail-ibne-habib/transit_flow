const { City } = require('../models');
const HttpError = require('../utils/httpError');
const { requireObjectId, handleMongoError } = require('../utils/mongo');

async function listCities(_req, res, next) {
  try {
    const cities = await City.find().sort({ name: 1 }).lean();
    res.json({ cities });
  } catch (err) {
    next(err);
  }
}

async function getCity(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'city id');
    const city = await City.findById(id).lean();
    if (!city) {
      throw new HttpError(404, 'City not found');
    }
    res.json({ city });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function createCity(req, res, next) {
  try {
    const { name, code, isActive } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new HttpError(400, 'name is required');
    }

    const city = await City.create({
      name: name.trim(),
      code: code != null && String(code).trim() !== '' ? String(code).trim() : undefined,
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    res.status(201).json({ city });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function updateCity(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'city id');
    const city = await City.findById(id);
    if (!city) {
      throw new HttpError(404, 'City not found');
    }

    const { name, code, isActive } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        throw new HttpError(400, 'name must be a non-empty string');
      }
      city.name = name.trim();
    }
    if (code !== undefined) {
      city.code = code === null || String(code).trim() === '' ? undefined : String(code).trim();
    }
    if (isActive !== undefined) {
      city.isActive = Boolean(isActive);
    }

    await city.save();
    res.json({ city });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  listCities,
  getCity,
  createCity,
  updateCity,
};
