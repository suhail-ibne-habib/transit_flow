const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
  listCities,
  getCity,
  createCity,
  updateCity,
} = require('../controllers/citiesController');

const router = express.Router();

router.use(requireAdmin);

router.get('/', listCities);
router.post('/', createCity);
router.get('/:id', getCity);
router.patch('/:id', updateCity);

module.exports = router;
