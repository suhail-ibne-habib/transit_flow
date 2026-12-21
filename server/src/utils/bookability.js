const { City, Route, Trip } = require('../models');
const HttpError = require('./httpError');

/**
 * Only active cities + an active route are bookable (search/book gate).
 * @param {import('mongoose').Types.ObjectId|string} fromCityId
 * @param {import('mongoose').Types.ObjectId|string} toCityId
 * @returns {Promise<import('mongoose').Document>}
 */
async function findBookableRoute(fromCityId, toCityId) {
  const [fromCity, toCity] = await Promise.all([
    City.findById(fromCityId).lean(),
    City.findById(toCityId).lean(),
  ]);

  if (!fromCity || !toCity) {
    throw new HttpError(404, 'Origin or destination city not found');
  }
  if (!fromCity.isActive || !toCity.isActive) {
    throw new HttpError(400, 'Origin and destination must be active cities');
  }

  const route = await Route.findOne({
    fromCity: fromCityId,
    toCity: toCityId,
    isActive: true,
  }).lean();

  if (!route) {
    throw new HttpError(404, 'No active route for this corridor');
  }

  return { fromCity, toCity, route };
}

/**
 * Trip is bookable when it is active + scheduled and its route/cities are active.
 * @param {import('mongoose').Types.ObjectId|string} tripId
 * @returns {Promise<{ trip: object, route: object, fromCity: object, toCity: object }>}
 */
async function assertTripBookable(tripId) {
  const trip = await Trip.findById(tripId).lean();
  if (!trip) {
    throw new HttpError(404, 'Trip not found');
  }
  if (!trip.isActive || trip.status !== 'scheduled') {
    throw new HttpError(400, 'Trip is not available for booking');
  }

  const route = await Route.findById(trip.route)
    .populate('fromCity')
    .populate('toCity')
    .lean();

  if (!route) {
    throw new HttpError(404, 'Route for trip not found');
  }
  if (!route.isActive) {
    throw new HttpError(400, 'Route is not active');
  }
  if (!route.fromCity?.isActive || !route.toCity?.isActive) {
    throw new HttpError(400, 'Route cities must be active');
  }

  return {
    trip,
    route,
    fromCity: route.fromCity,
    toCity: route.toCity,
  };
}

module.exports = {
  findBookableRoute,
  assertTripBookable,
};
