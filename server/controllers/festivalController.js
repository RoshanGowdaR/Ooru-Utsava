const Festival = require('../models/Festival');

// @desc    Get all festivals
// @route   GET /api/festivals
// @access  Public
exports.getFestivals = async (req, res, next) => {
  try {
    const festivals = await Festival.find().sort({ startDate: 1 });
    res.status(200).json({ success: true, count: festivals.length, data: festivals });
  } catch (error) {
    next(error);
  }
};

// @desc    Get festival by slug or ID
// @route   GET /api/festivals/:slugOrId
// @access  Public
exports.getFestival = async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isObjectId = slugOrId.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: slugOrId } : { slug: slugOrId };

    const festival = await Festival.findOne(query).populate('relatedEvents');

    if (!festival) {
      return res.status(404).json({ success: false, message: 'Festival not found' });
    }

    res.status(200).json({ success: true, data: festival });
  } catch (error) {
    next(error);
  }
};

// @desc    Create festival
// @route   POST /api/festivals
// @access  Private (Admin)
exports.createFestival = async (req, res, next) => {
  try {
    const festival = await Festival.create(req.body);
    res.status(201).json({ success: true, data: festival });
  } catch (error) {
    next(error);
  }
};

// @desc    Update festival
// @route   PUT /api/festivals/:id
// @access  Private (Admin)
exports.updateFestival = async (req, res, next) => {
  try {
    const festival = await Festival.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!festival) {
      return res.status(404).json({ success: false, message: 'Festival not found' });
    }
    res.status(200).json({ success: true, data: festival });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete festival
// @route   DELETE /api/festivals/:id
// @access  Private (Admin)
exports.deleteFestival = async (req, res, next) => {
  try {
    const festival = await Festival.findByIdAndDelete(req.params.id);
    if (!festival) {
      return res.status(404).json({ success: false, message: 'Festival not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
