const express = require('express');
const router = express.Router();
const { getSavedEvents, saveEvent, unsaveEvent } = require('../controllers/savedController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getSavedEvents);
router.post('/:eventId', saveEvent);
router.delete('/:eventId', unsaveEvent);

module.exports = router;
