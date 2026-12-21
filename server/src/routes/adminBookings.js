const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
  issueTicket,
  listBookings,
  getBooking,
  cancelBooking,
} = require('../controllers/adminBookingsController');

const router = express.Router();

router.use(requireAdmin);

router.get('/', listBookings);
router.post('/', issueTicket);
router.post('/:id/cancel', cancelBooking);
router.get('/:idOrCode', getBooking);

module.exports = router;
