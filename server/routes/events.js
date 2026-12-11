const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  getFeaturedEvents,
  getTodayEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// Public routes
router.get('/featured', getFeaturedEvents);
router.get('/today', getTodayEvents);
router.get('/', getEvents);
router.get('/:slugOrId', getEvent);

// Protected routes (organizer & admin)
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
