const { Booking, SeatOccupancy } = require('../models');
const HttpError = require('./httpError');

/**
 * Reserve seats for a booking inside an open transaction.
 * Unique (trip, seatNumber) rejects concurrent claims with 11000.
 * @param {{ tripId: unknown, seatNumbers: string[], bookingId: unknown, session: import('mongoose').ClientSession }} args
 */
async function claimSeats({ tripId, seatNumbers, bookingId, session }) {
  try {
    await SeatOccupancy.insertMany(
      seatNumbers.map((seatNumber) => ({
        trip: tripId,
        seatNumber,
        booking: bookingId,
      })),
      { session, ordered: true },
    );
  } catch (err) {
    if (err?.code === 11000) {
      throw new HttpError(409, 'One or more seats were just taken');
    }
    throw err;
  }
}

/**
 * Free seats when a booking is cancelled.
 * @param {{ tripId: unknown, seatNumbers: string[], session?: import('mongoose').ClientSession }} args
 */
async function releaseSeats({ tripId, seatNumbers, session }) {
  const query = SeatOccupancy.deleteMany({
    trip: tripId,
    seatNumber: { $in: seatNumbers },
  });
  if (session) {
    query.session(session);
  }
  await query;
}

/**
 * Ensure occupancy rows exist for every confirmed booking (one-time / startup backfill).
 * Safe to run repeatedly.
 */
async function syncSeatOccupancyFromBookings() {
  const confirmed = await Booking.find({ status: 'confirmed' })
    .select('_id trip seatNumbers')
    .lean();

  let inserted = 0;
  for (const booking of confirmed) {
    for (const seatNumber of booking.seatNumbers || []) {
      try {
        await SeatOccupancy.updateOne(
          { trip: booking.trip, seatNumber },
          {
            $setOnInsert: {
              trip: booking.trip,
              seatNumber,
              booking: booking._id,
            },
          },
          { upsert: true },
        );
        inserted += 1;
      } catch (err) {
        if (err?.code === 11000) {
          continue;
        }
        throw err;
      }
    }
  }
  return inserted;
}

module.exports = {
  claimSeats,
  releaseSeats,
  syncSeatOccupancyFromBookings,
};
