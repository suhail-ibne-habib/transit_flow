const express = require('express');
const { searchTrips, getTripSeats } = require('../controllers/searchController');

const router = express.Router();

router.get('/search', searchTrips);
router.get('/:id/seats', getTripSeats);

module.exports = router;
