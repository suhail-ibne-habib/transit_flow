const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  createBooking,
  listMyBookings,
  getMyBooking,
  cancelBooking,
} = require('../controllers/bookingsController');

const router = express.Router();

router.use(requireAuth);

router.get('/', listMyBookings);
router.post('/', createBooking);
router.post('/:id/cancel', cancelBooking);
router.get('/:idOrCode', getMyBooking);

module.exports = router;
