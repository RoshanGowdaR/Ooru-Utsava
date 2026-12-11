const express = require('express');
const router = express.Router();
const {
  createOrUpdateRSVP,
  getMyRSVPs,
  checkEventRSVP,
} = require('../controllers/rsvpController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', createOrUpdateRSVP);
router.get('/my', getMyRSVPs);
router.get('/event/:eventId', checkEventRSVP);

module.exports = router;
