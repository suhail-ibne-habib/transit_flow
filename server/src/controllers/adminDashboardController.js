const { City, Route, Trip, Booking } = require('../models');
const { CURRENCY } = require('../constants');
const { handleMongoError } = require('../utils/mongo');

const RECENT_BOOKING_POPULATE = {
  path: 'trip',
  populate: {
    path: 'route',
    populate: [
      { path: 'fromCity', select: 'name code' },
      { path: 'toCity', select: 'name code' },
    ],
  },
};

/**
 * Light admin dashboard: entity counts + recent bookings.
 */
async function getDashboard(_req, res, next) {
  try {
    const [
      cities,
      routes,
      trips,
      bookingsConfirmed,
      bookingsCancelled,
      bookingsTotal,
      recentBookings,
    ] = await Promise.all([
      City.countDocuments(),
      Route.countDocuments(),
      Trip.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.countDocuments(),
      Booking.find()
        .populate(RECENT_BOOKING_POPULATE)
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    res.json({
      counts: {
        cities,
        routes,
        trips,
        bookings: {
          total: bookingsTotal,
          confirmed: bookingsConfirmed,
          cancelled: bookingsCancelled,
        },
      },
      recentBookings,
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  getDashboard,
};
