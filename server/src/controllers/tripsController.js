const { Route, Trip } = require('../models');
const { LAYOUT_STANDARD } = require('../models/Trip');
const HttpError = require('../utils/httpError');
const { requireObjectId, handleMongoError } = require('../utils/mongo');

const TRIP_POPULATE = {
  path: 'route',
  populate: [
    { path: 'fromCity', select: 'name code isActive' },
    { path: 'toCity', select: 'name code isActive' },
  ],
};

const ALLOWED_STATUSES = new Set(['scheduled', 'departed', 'cancelled']);

async function assertRouteExists(routeId) {
  const route = await Route.findById(routeId).lean();
  if (!route) {
    throw new HttpError(400, 'route does not exist');
  }
  return route;
}

async function listTrips(req, res, next) {
  try {
    const filter = {};
    if (req.query.route) {
      filter.route = requireObjectId(req.query.route, 'route');
    }
    if (req.query.status) {
      if (!ALLOWED_STATUSES.has(req.query.status)) {
        throw new HttpError(400, 'Invalid status filter');
      }
      filter.status = req.query.status;
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true' || req.query.isActive === true;
    }

    const trips = await Trip.find(filter)
      .populate(TRIP_POPULATE)
      .sort({ departureAt: 1 })
      .lean();
    res.json({ trips });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function getTrip(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'trip id');
    const trip = await Trip.findById(id).populate(TRIP_POPULATE).lean();
    if (!trip) {
      throw new HttpError(404, 'Trip not found');
    }
    res.json({ trip });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function createTrip(req, res, next) {
  try {
    const { route, departureAt, layout, isActive, status } = req.body || {};

    if (!route) {
      throw new HttpError(400, 'route is required');
    }
    requireObjectId(route, 'route');
    await assertRouteExists(route);

    if (!departureAt) {
      throw new HttpError(400, 'departureAt is required');
    }
    const when = new Date(departureAt);
    if (Number.isNaN(when.getTime())) {
      throw new HttpError(400, 'departureAt must be a valid date');
    }

    if (layout !== undefined && layout !== LAYOUT_STANDARD) {
      throw new HttpError(400, `layout must be "${LAYOUT_STANDARD}"`);
    }
    if (status !== undefined && !ALLOWED_STATUSES.has(status)) {
      throw new HttpError(400, 'Invalid status');
    }

    const trip = await Trip.create({
      route,
      departureAt: when,
      layout: layout || LAYOUT_STANDARD,
      isActive: isActive === undefined ? true : Boolean(isActive),
      status: status || 'scheduled',
    });

    await trip.populate(TRIP_POPULATE);
    res.status(201).json({ trip });
  } catch (err) {
    handleMongoError(err, next);
  }
}

async function updateTrip(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'trip id');
    const trip = await Trip.findById(id);
    if (!trip) {
      throw new HttpError(404, 'Trip not found');
    }

    const { route, departureAt, layout, isActive, status } = req.body || {};

    if (route !== undefined) {
      requireObjectId(route, 'route');
      await assertRouteExists(route);
      trip.route = route;
    }

    if (departureAt !== undefined) {
      const when = new Date(departureAt);
      if (Number.isNaN(when.getTime())) {
        throw new HttpError(400, 'departureAt must be a valid date');
      }
      trip.departureAt = when;
    }

    if (layout !== undefined) {
      if (layout !== LAYOUT_STANDARD) {
        throw new HttpError(400, `layout must be "${LAYOUT_STANDARD}"`);
      }
      trip.layout = layout;
    }

    if (isActive !== undefined) {
      trip.isActive = Boolean(isActive);
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.has(status)) {
        throw new HttpError(400, 'Invalid status');
      }
      trip.status = status;
    }

    await trip.save();
    await trip.populate(TRIP_POPULATE);
    res.json({ trip });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  listTrips,
  getTrip,
  createTrip,
  updateTrip,
};
