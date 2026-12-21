const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');
const meRouter = require('./routes/me');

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

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}

module.exports = createApp;
