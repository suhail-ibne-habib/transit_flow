const mongoose = require('mongoose');

/**
 * One row per taken seat on a trip. Unique (trip, seatNumber) makes concurrent
 * bookings race-safe even when two transactions both pass a bookings-only check.
 */
const seatOccupancySchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    seatNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

seatOccupancySchema.index({ trip: 1, seatNumber: 1 }, { unique: true });

module.exports = mongoose.model('SeatOccupancy', seatOccupancySchema);
