const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
  listTrips,
  getTrip,
  createTrip,
  updateTrip,
} = require('../controllers/tripsController');

const router = express.Router();

router.use(requireAdmin);

router.get('/', listTrips);
router.post('/', createTrip);
router.get('/:id', getTrip);
router.patch('/:id', updateTrip);

module.exports = router;
