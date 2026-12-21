const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    seatNumbers: {
      type: [String],
      required: true,
      validate: {
        validator(seats) {
          return Array.isArray(seats) && seats.length > 0;
        },
        message: 'At least one seat number is required',
      },
    },
    passengerName: {
      type: String,
      required: true,
      trim: true,
    },
    passengerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    totalFare: {
      type: Number,
      required: true,
      min: 0,
    },
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    bookedBy: {
      type: String,
      enum: ['customer', 'admin'],
      required: true,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
      index: true,
    },
  },
  { timestamps: true },
);

bookingSchema.index({ trip: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
