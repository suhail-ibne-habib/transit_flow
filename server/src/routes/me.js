const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    session: {
      id: req.session.id,
      expiresAt: req.session.expiresAt,
    },
  });
});

module.exports = router;
