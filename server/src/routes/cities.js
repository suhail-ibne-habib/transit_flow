const express = require('express');
const { listActiveCities } = require('../controllers/publicCitiesController');

const router = express.Router();

router.get('/', listActiveCities);

module.exports = router;
