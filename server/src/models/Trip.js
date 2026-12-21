const mongoose = require('mongoose');

const LAYOUT_STANDARD = 'standard';

const tripSchema = new mongoose.Schema(
  {
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
      index: true,
    },
    departureAt: {
      type: Date,
      required: true,
      index: true,
    },
    layout: {
      type: String,
      enum: [LAYOUT_STANDARD],
      default: LAYOUT_STANDARD,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'departed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
  },
  { timestamps: true },
);

tripSchema.index({ route: 1, departureAt: 1 });

module.exports = mongoose.model('Trip', tripSchema);
module.exports.LAYOUT_STANDARD = LAYOUT_STANDARD;
