const User = require('../models/User');

// @desc    Get bookmarked / saved events for logged-in user
// @route   GET /api/saved
// @access  Private
exports.getSavedEvents = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'savedEvents',
      populate: [
        { path: 'category', select: 'name icon color' },
        { path: 'ward', select: 'number name area' },
      ],
    });

    res.status(200).json({
      success: true,
      count: user.savedEvents.length,
      data: user.savedEvents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save / bookmark event
// @route   POST /api/saved/:eventId
// @access  Private
exports.saveEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user.id);

    if (user.savedEvents.includes(eventId)) {
      return res.status(400).json({ success: false, message: 'Event already saved' });
    }

    user.savedEvents.push(eventId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Event saved to bookmarks',
      data: user.savedEvents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove event from bookmarks
// @route   DELETE /api/saved/:eventId
// @access  Private
exports.unsaveEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user.id);

    user.savedEvents = user.savedEvents.filter((id) => id.toString() !== eventId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Event removed from bookmarks',
      data: user.savedEvents,
    });
  } catch (error) {
    next(error);
  }
};
