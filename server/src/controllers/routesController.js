const { City, Route } = require('../models');
const { CURRENCY } = require('../constants');
const HttpError = require('../utils/httpError');
const { requireObjectId, handleMongoError } = require('../utils/mongo');

const CITY_POPULATE = [
  { path: 'fromCity', select: 'name code isActive' },
  { path: 'toCity', select: 'name code isActive' },
];

/**
 * Ensure both city ids exist (admin route create/update).
 * @param {string} fromCityId
 * @param {string} toCityId
 */
async function assertCitiesExist(fromCityId, toCityId) {
  if (String(fromCityId) === String(toCityId)) {
    throw new HttpError(400, 'toCity must be different from fromCity');
  }

  const [fromCity, toCity] = await Promise.all([
    City.findById(fromCityId).lean(),
    City.findById(toCityId).lean(),
  ]);

  if (!fromCity) {
    throw new HttpError(400, 'fromCity does not exist');
  }
  if (!toCity) {
    throw new HttpError(400, 'toCity does not exist');
  }

  return { fromCity, toCity };
}

async function listRoutes(_req, res, next) {
  try {
    const routes = await Route.find()
      .populate(CITY_POPULATE)
      .sort({ createdAt: -1 })
      .lean();
    res.json({ routes, currency: CURRENCY });
  } catch (err) {
    next(err);
  }
}

async function getRoute(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'route id');
    const route = await Route.findById(id).populate(CITY_POPULATE).lean();
    if (!route) {
      throw new HttpError(404, 'Route not found');
    }
    res.json({ route, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function createRoute(req, res, next) {
  try {
    const { fromCity, toCity, fare, estimatedDurationMinutes, isActive } = req.body || {};

    if (!fromCity || !toCity) {
      throw new HttpError(400, 'fromCity and toCity are required');
    }
    requireObjectId(fromCity, 'fromCity');
    requireObjectId(toCity, 'toCity');

    if (fare === undefined || fare === null || Number.isNaN(Number(fare))) {
      throw new HttpError(400, 'fare is required and must be a number');
    }
    if (Number(fare) < 0) {
      throw new HttpError(400, 'fare must be >= 0');
    }

    await assertCitiesExist(fromCity, toCity);

    const route = await Route.create({
      fromCity,
      toCity,
      fare: Number(fare),
      estimatedDurationMinutes:
        estimatedDurationMinutes === undefined || estimatedDurationMinutes === null
          ? undefined
          : Number(estimatedDurationMinutes),
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    await route.populate(CITY_POPULATE);
    res.status(201).json({ route, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function updateRoute(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'route id');
    const route = await Route.findById(id);
    if (!route) {
      throw new HttpError(404, 'Route not found');
    }

    const { fromCity, toCity, fare, estimatedDurationMinutes, isActive } = req.body || {};

    const nextFrom = fromCity !== undefined ? fromCity : route.fromCity;
    const nextTo = toCity !== undefined ? toCity : route.toCity;

    if (fromCity !== undefined) {
      requireObjectId(fromCity, 'fromCity');
    }
    if (toCity !== undefined) {
      requireObjectId(toCity, 'toCity');
    }

    if (fromCity !== undefined || toCity !== undefined) {
      await assertCitiesExist(nextFrom, nextTo);
      route.fromCity = nextFrom;
      route.toCity = nextTo;
    }

    if (fare !== undefined) {
      if (fare === null || Number.isNaN(Number(fare))) {
        throw new HttpError(400, 'fare must be a number');
      }
      if (Number(fare) < 0) {
        throw new HttpError(400, 'fare must be >= 0');
      }
      route.fare = Number(fare);
    }

    if (estimatedDurationMinutes !== undefined) {
      if (estimatedDurationMinutes === null) {
        route.estimatedDurationMinutes = undefined;
      } else {
        const mins = Number(estimatedDurationMinutes);
        if (Number.isNaN(mins) || mins < 1) {
          throw new HttpError(400, 'estimatedDurationMinutes must be >= 1');
        }
        route.estimatedDurationMinutes = mins;
      }
    }

    if (isActive !== undefined) {
      route.isActive = Boolean(isActive);
    }

    await route.save();
    await route.populate(CITY_POPULATE);
    res.json({ route, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  listRoutes,
  getRoute,
  createRoute,
  updateRoute,
};
