const mongoose = require('mongoose');
const { Booking } = require('../models');
const { CURRENCY } = require('../constants');
const HttpError = require('../utils/httpError');
const { assertTripBookable } = require('../utils/bookability');
const { requireObjectId, handleMongoError } = require('../utils/mongo');
const { areValidSeatsForLayout } = require('../utils/seats');
const { releaseSeats } = require('../utils/seatOccupancy');
const {
  findOrCreateCustomer,
  getUserSummary,
  normalizePhone,
} = require('../utils/customers');
const { createBookingWithSeats } = require('./bookingsController');

const BOOKING_POPULATE = {
  path: 'trip',
  populate: {
    path: 'route',
    populate: [
      { path: 'fromCity', select: 'name code' },
      { path: 'toCity', select: 'name code' },
    ],
  },
};

function normalizeSeatNumbers(raw) {
  if (!Array.isArray(raw)) return null;
  return raw.map((s) => String(s).trim().toUpperCase());
}

async function attachCustomer(booking) {
  if (!booking) return booking;
  const userId = booking.user?._id || booking.user;
  const customer = await getUserSummary(userId);
  return { ...booking, customer };
}

/**
 * Counter issue-ticket: trip + seats + passenger; link/create customer.
 * Body: tripId, seatNumbers, passengerName, passengerPhone, email? 
 */
async function issueTicket(req, res, next) {
  try {
    const {
      tripId,
      seatNumbers: rawSeats,
      passengerName,
      passengerPhone,
      email,
    } = req.body || {};

    if (!tripId) {
      throw new HttpError(400, 'tripId is required');
    }
    requireObjectId(tripId, 'tripId');

    const seatNumbers = normalizeSeatNumbers(rawSeats);
    if (!seatNumbers || seatNumbers.length === 0) {
      throw new HttpError(400, 'seatNumbers must be a non-empty array');
    }

    if (typeof passengerName !== 'string' || !passengerName.trim()) {
      throw new HttpError(400, 'passengerName is required');
    }
    if (typeof passengerPhone !== 'string' || !passengerPhone.trim()) {
      throw new HttpError(400, 'passengerPhone is required');
    }

    const { trip, route } = await assertTripBookable(tripId);

    if (!areValidSeatsForLayout(seatNumbers, trip.layout)) {
      throw new HttpError(
        400,
        'seatNumbers must be unique seats from the trip layout',
      );
    }

    const { userId, created: customerCreated } = await findOrCreateCustomer({
      email,
      phone: passengerPhone,
      name: passengerName,
    });

    const booking = await createBookingWithSeats({
      userId,
      trip,
      route,
      seatNumbers,
      passengerName: passengerName.trim(),
      passengerPhone: normalizePhone(passengerPhone),
      bookedBy: 'admin',
    });

    await booking.populate(BOOKING_POPULATE);
    const lean = booking.toObject();
    const withCustomer = await attachCustomer(lean);

    res.status(201).json({
      booking: withCustomer,
      customerCreated,
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/**
 * Admin bookings list with optional filters + pagination.
 * Query: status, bookedBy, tripId, ticketCode, q, limit, skip
 */
async function listBookings(req, res, next) {
  try {
    const filter = {};

    if (req.query.status) {
      if (!['confirmed', 'cancelled'].includes(req.query.status)) {
        throw new HttpError(400, 'Invalid status filter');
      }
      filter.status = req.query.status;
    }

    if (req.query.bookedBy) {
      if (!['customer', 'admin'].includes(req.query.bookedBy)) {
        throw new HttpError(400, 'Invalid bookedBy filter');
      }
      filter.bookedBy = req.query.bookedBy;
    }

    if (req.query.tripId) {
      requireObjectId(req.query.tripId, 'tripId');
      filter.trip = req.query.tripId;
    }

    if (req.query.ticketCode) {
      filter.ticketCode = String(req.query.ticketCode).trim().toUpperCase();
    }

    if (req.query.q) {
      const q = String(req.query.q).trim();
      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(escaped, 'i');
        filter.$or = [
          { passengerName: re },
          { passengerPhone: re },
          { ticketCode: re },
        ];
      }
    }

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 50, 1),
      100,
    );
    const skip = Math.max(parseInt(req.query.skip, 10) || 0, 0);

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate(BOOKING_POPULATE)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const withCustomers = await Promise.all(bookings.map(attachCustomer));

    res.json({
      bookings: withCustomers,
      total,
      limit,
      skip,
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/** Admin booking detail by Mongo id or ticket code. */
async function getBooking(req, res, next) {
  try {
    const { idOrCode } = req.params;
    if (!idOrCode || !String(idOrCode).trim()) {
      throw new HttpError(400, 'Booking id or ticket code is required');
    }

    const key = String(idOrCode).trim();
    let booking = null;

    if (mongoose.Types.ObjectId.isValid(key)) {
      booking = await Booking.findById(key).populate(BOOKING_POPULATE).lean();
    }

    if (!booking) {
      booking = await Booking.findOne({
        ticketCode: key.toUpperCase(),
      })
        .populate(BOOKING_POPULATE)
        .lean();
    }

    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }

    res.json({
      booking: await attachCustomer(booking),
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/** Admin cancel booking — frees seats via status → cancelled. */
async function cancelBooking(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'booking id');
    const booking = await Booking.findById(id);
    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }

    if (booking.status === 'cancelled') {
      throw new HttpError(400, 'Booking is already cancelled');
    }

    await mongoose.connection.transaction(async (session) => {
      booking.status = 'cancelled';
      await booking.save({ session });
      await releaseSeats({
        tripId: booking.trip,
        seatNumbers: booking.seatNumbers,
        session,
      });
    });

    await booking.populate(BOOKING_POPULATE);

    const lean = booking.toObject();
    res.json({
      booking: await attachCustomer(lean),
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  issueTicket,
  listBookings,
  getBooking,
  cancelBooking,
};
