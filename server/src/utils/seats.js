const { Booking } = require('../models');
const { LAYOUT_STANDARD } = require('../models/Trip');

const STANDARD_ROWS = 10;
const STANDARD_COLUMNS = ['A', 'B', 'C', 'D'];

/**
 * Fixed v1 layout: 10 rows × 4 seats (1A 1B | aisle | 1C 1D … 10A–10D).
 * @returns {string[]}
 */
function generateStandardSeatIds() {
  const seats = [];
  for (let row = 1; row <= STANDARD_ROWS; row += 1) {
    for (const col of STANDARD_COLUMNS) {
      seats.push(`${row}${col}`);
    }
  }
  return seats;
}

const STANDARD_SEAT_IDS = generateStandardSeatIds();
const STANDARD_SEAT_SET = new Set(STANDARD_SEAT_IDS);

/**
 * @param {string} layoutKey
 * @returns {string[]}
 */
function getSeatIdsForLayout(layoutKey = LAYOUT_STANDARD) {
  if (layoutKey === LAYOUT_STANDARD) {
    return [...STANDARD_SEAT_IDS];
  }
  throw new Error(`Unknown seat layout: ${layoutKey}`);
}

/**
 * @param {string[]} seatNumbers
 * @param {string} [layoutKey]
 * @returns {boolean}
 */
function areValidSeatsForLayout(seatNumbers, layoutKey = LAYOUT_STANDARD) {
  if (!Array.isArray(seatNumbers) || seatNumbers.length === 0) {
    return false;
  }
  const valid =
    layoutKey === LAYOUT_STANDARD
      ? STANDARD_SEAT_SET
      : new Set(getSeatIdsForLayout(layoutKey));
  const seen = new Set();
  for (const seat of seatNumbers) {
    if (!valid.has(seat) || seen.has(seat)) {
      return false;
    }
    seen.add(seat);
  }
  return true;
}

/**
 * Seat numbers on confirmed bookings for a trip (taken / unavailable).
 * @param {import('mongoose').Types.ObjectId|string} tripId
 * @param {{ session?: import('mongoose').ClientSession }} [options]
 * @returns {Promise<string[]>}
 */
async function getTakenSeatsForTrip(tripId, options = {}) {
  const query = Booking.find({
    trip: tripId,
    status: 'confirmed',
  }).select('seatNumbers');

  if (options.session) {
    query.session(options.session);
  }

  const bookings = await query.lean();

  const taken = new Set();
  for (const booking of bookings) {
    for (const seat of booking.seatNumbers || []) {
      taken.add(seat);
    }
  }
  return [...taken];
}

module.exports = {
  STANDARD_ROWS,
  STANDARD_COLUMNS,
  STANDARD_SEAT_IDS,
  LAYOUT_STANDARD,
  generateStandardSeatIds,
  getSeatIdsForLayout,
  areValidSeatsForLayout,
  getTakenSeatsForTrip,
};
