const express = require('express');
const router = express.Router();
const { getWards, getWard, createWard } = require('../controllers/wardController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getWards);
router.get('/:idOrNumber', getWard);
router.post('/', protect, authorize('admin'), createWard);

module.exports = router;
