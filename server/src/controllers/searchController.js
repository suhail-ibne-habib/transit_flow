const { Trip } = require('../models');
const { CURRENCY } = require('../constants');
const HttpError = require('../utils/httpError');
const { findBookableRoute, assertTripBookable } = require('../utils/bookability');
const { requireObjectId, handleMongoError } = require('../utils/mongo');
const {
  getSeatIdsForLayout,
  getTakenSeatsForTrip,
} = require('../utils/seats');

const TRIP_POPULATE = {
  path: 'route',
  populate: [
    { path: 'fromCity', select: 'name code isActive' },
    { path: 'toCity', select: 'name code isActive' },
  ],
};

/**
 * Parse YYYY-MM-DD into [start, end) UTC day bounds.
 * @param {string} dateStr
 * @returns {{ start: Date, end: Date }}
 */
function parseDateDayBounds(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new HttpError(400, 'date must be YYYY-MM-DD');
  }
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    throw new HttpError(400, 'date must be a valid calendar day');
  }
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

/**
 * Search bookable trips: origin + destination + date.
 * Query: fromCity, toCity, date (YYYY-MM-DD)
 */
async function searchTrips(req, res, next) {
  try {
    const { fromCity, toCity, date } = req.query;

    if (!fromCity || !toCity || !date) {
      throw new HttpError(400, 'fromCity, toCity, and date are required');
    }

    requireObjectId(fromCity, 'fromCity');
    requireObjectId(toCity, 'toCity');

    if (String(fromCity) === String(toCity)) {
      throw new HttpError(400, 'fromCity and toCity must be different');
    }

    const { route } = await findBookableRoute(fromCity, toCity);
    const { start, end } = parseDateDayBounds(String(date));

    const trips = await Trip.find({
      route: route._id,
      isActive: true,
      status: 'scheduled',
      departureAt: { $gte: start, $lt: end },
    })
      .populate(TRIP_POPULATE)
      .sort({ departureAt: 1 })
      .lean();

    res.json({
      route: {
        _id: route._id,
        fare: route.fare,
        estimatedDurationMinutes: route.estimatedDurationMinutes,
        currency: CURRENCY,
      },
      trips,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/**
 * Seat map + taken seats for a bookable trip, plus summary for the booking UI.
 */
async function getTripSeats(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'trip id');
    const { trip, route } = await assertTripBookable(id);

    const seats = getSeatIdsForLayout(trip.layout);
    const takenSeats = await getTakenSeatsForTrip(trip._id);

    res.json({
      tripId: trip._id,
      layout: trip.layout,
      seats,
      takenSeats,
      availableCount: seats.length - takenSeats.length,
      currency: CURRENCY,
      trip: {
        _id: trip._id,
        departureAt: trip.departureAt,
        layout: trip.layout,
        status: trip.status,
        route: {
          _id: route._id,
          fare: route.fare,
          estimatedDurationMinutes: route.estimatedDurationMinutes,
          fromCity: route.fromCity
            ? {
                _id: route.fromCity._id,
                name: route.fromCity.name,
                code: route.fromCity.code,
              }
            : null,
          toCity: route.toCity
            ? {
                _id: route.toCity._id,
                name: route.toCity.name,
                code: route.toCity.code,
              }
            : null,
        },
      },
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  searchTrips,
  getTripSeats,
  parseDateDayBounds,
};
