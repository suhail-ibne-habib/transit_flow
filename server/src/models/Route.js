const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    fromCity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City',
      required: true,
    },
    toCity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City',
      required: true,
    },
    fare: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedDurationMinutes: {
      type: Number,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
);

routeSchema.index({ fromCity: 1, toCity: 1 }, { unique: true });

// Mongoose 9: pre hooks must not use next() — sync / async / promise only.
routeSchema.pre('validate', function ensureDifferentCities() {
  if (this.fromCity && this.toCity && String(this.fromCity) === String(this.toCity)) {
    this.invalidate('toCity', 'toCity must be different from fromCity');
  }
});

module.exports = mongoose.model('Route', routeSchema);
