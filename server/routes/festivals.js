const express = require('express');
const router = express.Router();
const {
  getFestivals,
  getFestival,
  createFestival,
  updateFestival,
  deleteFestival,
} = require('../controllers/festivalController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getFestivals);
router.get('/:slugOrId', getFestival);

router.post('/', protect, authorize('admin'), createFestival);
router.put('/:id', protect, authorize('admin'), updateFestival);
router.delete('/:id', protect, authorize('admin'), deleteFestival);

module.exports = router;
