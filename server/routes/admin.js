const express = require('express');
const router = express.Router();
const {
  getStats,
  getPendingEvents,
  updateEventStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/pending', getPendingEvents);
router.put('/events/:id/status', updateEventStatus);

module.exports = router;
