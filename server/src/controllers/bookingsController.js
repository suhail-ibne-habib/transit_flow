const mongoose = require('mongoose');
const { Booking } = require('../models');
const { CURRENCY } = require('../constants');
const HttpError = require('../utils/httpError');
const { assertTripBookable } = require('../utils/bookability');
const { requireObjectId, handleMongoError } = require('../utils/mongo');
const {
  areValidSeatsForLayout,
  getTakenSeatsForTrip,
} = require('../utils/seats');
const { claimSeats, releaseSeats } = require('../utils/seatOccupancy');
const { generateTicketCode } = require('../utils/ticketCode');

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

const MAX_TICKET_CODE_ATTEMPTS = 5;

function normalizeSeatNumbers(raw) {
  if (!Array.isArray(raw)) return null;
  return raw.map((s) => String(s).trim().toUpperCase());
}

function isOwner(user, booking) {
  return String(booking.user) === String(user.id);
}

function isAdmin(user) {
  return user?.role === 'admin';
}

async function createBookingWithSeats({
  userId,
  trip,
  route,
  seatNumbers,
  passengerName,
  passengerPhone,
  bookedBy,
}) {
  const totalFare = route.fare * seatNumbers.length;

  return mongoose.connection.transaction(async (session) => {
    const taken = await getTakenSeatsForTrip(trip._id, { session });
    const takenSet = new Set(taken);
    const conflict = seatNumbers.filter((seat) => takenSet.has(seat));
    if (conflict.length > 0) {
      throw new HttpError(
        409,
        `Seats already taken: ${conflict.join(', ')}`,
      );
    }

    let booking;
    let lastErr;
    for (let attempt = 0; attempt < MAX_TICKET_CODE_ATTEMPTS; attempt += 1) {
      try {
        const created = await Booking.create(
          [
            {
              user: userId,
              trip: trip._id,
              seatNumbers,
              passengerName,
              passengerPhone,
              totalFare,
              ticketCode: generateTicketCode(),
              bookedBy,
              status: 'confirmed',
            },
          ],
          { session },
        );
        booking = created[0];
        break;
      } catch (err) {
        lastErr = err;
        if (err?.code === 11000 && err?.keyPattern?.ticketCode) {
          continue;
        }
        throw err;
      }
    }

    if (!booking) {
      throw lastErr || new HttpError(500, 'Could not allocate ticket code');
    }

    // Unique (trip, seat) occupancy — covers concurrent book races.
    await claimSeats({
      tripId: trip._id,
      seatNumbers,
      bookingId: booking._id,
      session,
    });

    return booking;
  });
}

/**
 * Confirm-on-book for authenticated customers.
 * Body: tripId, seatNumbers, passengerName, passengerPhone
 */
async function createBooking(req, res, next) {
  try {
    const { tripId, seatNumbers: rawSeats, passengerName, passengerPhone } =
      req.body || {};

    if (!tripId) {
      throw new HttpError(400, 'tripId is required');
    }
    requireObjectId(tripId, 'tripId');

    const seatNumbers = normalizeSeatNumbers(rawSeats);
    if (!seatNumbers || seatNumbers.length === 0) {
      throw new HttpError(400, 'seatNumbers must be a non-empty array');
    }

    if (
      typeof passengerName !== 'string' ||
      !passengerName.trim()
    ) {
      throw new HttpError(400, 'passengerName is required');
    }
    if (
      typeof passengerPhone !== 'string' ||
      !passengerPhone.trim()
    ) {
      throw new HttpError(400, 'passengerPhone is required');
    }

    const { trip, route } = await assertTripBookable(tripId);

    if (!areValidSeatsForLayout(seatNumbers, trip.layout)) {
      throw new HttpError(
        400,
        'seatNumbers must be unique seats from the trip layout',
      );
    }

    const booking = await createBookingWithSeats({
      userId: req.user.id,
      trip,
      route,
      seatNumbers,
      passengerName: passengerName.trim(),
      passengerPhone: passengerPhone.trim(),
      bookedBy: 'customer',
    });

    await booking.populate(BOOKING_POPULATE);
    res.status(201).json({
      booking,
      currency: CURRENCY,
    });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/** List bookings for the authenticated user only. */
async function listMyBookings(req, res, next) {
  try {
    const filter = { user: req.user.id };
    if (req.query.status) {
      if (!['confirmed', 'cancelled'].includes(req.query.status)) {
        throw new HttpError(400, 'Invalid status filter');
      }
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate(BOOKING_POPULATE)
      .sort({ createdAt: -1 })
      .lean();

    res.json({ bookings, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/**
 * Get one booking by Mongo id or ticket code. Owner only (admins use Phase 5 list).
 */
async function getMyBooking(req, res, next) {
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

    if (!isOwner(req.user, booking) && !isAdmin(req.user)) {
      throw new HttpError(403, 'Not allowed to view this booking');
    }

    res.json({ booking, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

/**
 * Cancel booking (owner or admin). Frees seats via status → cancelled.
 */
async function cancelBooking(req, res, next) {
  try {
    const id = requireObjectId(req.params.id, 'booking id');
    const booking = await Booking.findById(id);
    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }

    if (!isOwner(req.user, booking) && !isAdmin(req.user)) {
      throw new HttpError(403, 'Not allowed to cancel this booking');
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

    res.json({ booking, currency: CURRENCY });
  } catch (err) {
    handleMongoError(err, next);
  }
}

module.exports = {
  createBooking,
  listMyBookings,
  getMyBooking,
  cancelBooking,
  createBookingWithSeats,
};
