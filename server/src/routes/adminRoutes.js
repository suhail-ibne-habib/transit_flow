const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const {
  listRoutes,
  getRoute,
  createRoute,
  updateRoute,
} = require('../controllers/routesController');

const router = express.Router();

router.use(requireAdmin);

router.get('/', listRoutes);
router.post('/', createRoute);
router.get('/:id', getRoute);
router.patch('/:id', updateRoute);

module.exports = router;
