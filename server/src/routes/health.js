const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/health', (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const ok = readyState === 1;

  res.status(ok ? 200 : 503).json({
    ok,
    service: 'transit-flow-api',
    db: { readyState },
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
