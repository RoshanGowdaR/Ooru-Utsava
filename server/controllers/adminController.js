const Event = require('../models/Event');
const User = require('../models/User');
const Category = require('../models/Category');
const Ward = require('../models/Ward');

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getStats = async (req, res, next) => {
  try {
    const totalEvents = await Event.countDocuments();
    const approvedEvents = await Event.countDocuments({ status: 'approved' });
    const pendingEvents = await Event.countDocuments({ status: 'pending' });
    const totalUsers = await User.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalWards = await Ward.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalEvents,
        approvedEvents,
        pendingEvents,
        totalUsers,
        totalCategories,
        totalWards,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending events queue
// @route   GET /api/admin/pending
// @access  Private (Admin)
exports.getPendingEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ status: 'pending' })
      .populate('category', 'name icon color')
      .populate('ward', 'number name')
      .populate('organizer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject event
// @route   PUT /api/admin/events/:id/status
// @access  Private (Admin)
exports.updateEventStatus = async (req, res, next) => {
  try {
    const { status, rejectReason } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const updateData = { status };
    if (rejectReason) updateData.rejectReason = rejectReason;

    const event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.status(200).json({
      success: true,
      message: `Event status updated to ${status}`,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};
