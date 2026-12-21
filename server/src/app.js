const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');
const meRouter = require('./routes/me');
const citiesRouter = require('./routes/cities');
const tripsRouter = require('./routes/trips');
const bookingsRouter = require('./routes/bookings');
const adminCitiesRouter = require('./routes/adminCities');
const adminRoutesRouter = require('./routes/adminRoutes');
const adminTripsRouter = require('./routes/adminTrips');
const adminBookingsRouter = require('./routes/adminBookings');
const adminDashboardRouter = require('./routes/adminDashboard');

async function createApp(auth) {
  const { toNodeHandler } = await import('better-auth/node');
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: true,
    }),
  );

  // Better Auth must run before express.json() so the body stream is intact.
  // Express v5 named wildcard (path-to-regexp).
  app.all('/api/auth/{*any}', toNodeHandler(auth));

  app.use(express.json());

  app.use('/api', healthRouter);
  app.use('/api', meRouter);

  app.use('/api/cities', citiesRouter);
  app.use('/api/trips', tripsRouter);
  app.use('/api/bookings', bookingsRouter);

  app.use('/api/admin/cities', adminCitiesRouter);
  app.use('/api/admin/routes', adminRoutesRouter);
  app.use('/api/admin/trips', adminTripsRouter);
  app.use('/api/admin/bookings', adminBookingsRouter);
  app.use('/api/admin/dashboard', adminDashboardRouter);

  app.use((req, res) => {
    res.status(404).json({ error: `Not found: ${req.method} ${req.path}` });
  });

  // Consistent API error shape: { error: string }
  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    if (status >= 500) {
      console.error(err);
    }
    res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

module.exports = createApp;
