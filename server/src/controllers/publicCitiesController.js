const { City } = require('../models');

/** Public: only active cities for origin/destination pickers. */
async function listActiveCities(_req, res, next) {
  try {
    const cities = await City.find({ isActive: true }).sort({ name: 1 }).lean();
    res.json({ cities });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listActiveCities,
};
