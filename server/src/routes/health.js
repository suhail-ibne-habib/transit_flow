const express = require('express');
const { getDbStatus } = require('../config/db');

const router = express.Router();

router.get('/health', (_req, res) => {
  const db = getDbStatus();
  const ok = db.readyState === 1;

  res.status(ok ? 200 : 503).json({
    ok,
    service: 'transit-flow-api',
    db,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
