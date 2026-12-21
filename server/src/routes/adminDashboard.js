const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { getDashboard } = require('../controllers/adminDashboardController');

const router = express.Router();

router.use(requireAdmin);

router.get('/', getDashboard);

module.exports = router;
