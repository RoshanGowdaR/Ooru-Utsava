const Ward = require('../models/Ward');
const Event = require('../models/Event');

// @desc    Get all wards
// @route   GET /api/wards
// @access  Public
exports.getWards = async (req, res, next) => {
  try {
    const wards = await Ward.find().sort({ number: 1 });
    res.status(200).json({ success: true, count: wards.length, data: wards });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ward with its upcoming events
// @route   GET /api/wards/:idOrNumber
// @access  Public
exports.getWard = async (req, res, next) => {
  try {
    const { idOrNumber } = req.params;
    let query = {};
    if (idOrNumber.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = idOrNumber;
    } else {
      query.number = Number(idOrNumber);
    }

    const ward = await Ward.findOne(query);
    if (!ward) {
      return res.status(404).json({ success: false, message: 'Ward not found' });
    }

    const events = await Event.find({ ward: ward._id, status: 'approved' })
      .populate('category', 'name icon color')
      .sort({ date: 1 })
      .limit(10);

    res.status(200).json({ success: true, data: { ...ward.toObject(), events } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create ward
// @route   POST /api/wards
// @access  Private (Admin)
exports.createWard = async (req, res, next) => {
  try {
    const ward = await Ward.create(req.body);
    res.status(201).json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};
