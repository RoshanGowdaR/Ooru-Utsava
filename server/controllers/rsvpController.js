const RSVP = require('../models/RSVP');
const Event = require('../models/Event');

// @desc    Toggle or create RSVP for an event
// @route   POST /api/rsvps
// @access  Private
exports.createOrUpdateRSVP = async (req, res, next) => {
  try {
    const { eventId, status = 'going' } = req.body;
    const userId = req.user.id;

    let rsvp = await RSVP.findOne({ user: userId, event: eventId });

    if (rsvp) {
      if (rsvp.status === status) {
        // Toggle off if same status clicked
        await rsvp.deleteOne();
        await Event.findByIdAndUpdate(eventId, { $inc: { rsvpCount: -1 } });
        return res.status(200).json({
          success: true,
          message: 'RSVP removed',
          data: { status: null, isRsvpd: false },
        });
      } else {
        rsvp.status = status;
        await rsvp.save();
        return res.status(200).json({
          success: true,
          message: `RSVP updated to ${status}`,
          data: { status, isRsvpd: true },
        });
      }
    }

    rsvp = await RSVP.create({ user: userId, event: eventId, status });
    await Event.findByIdAndUpdate(eventId, { $inc: { rsvpCount: 1 } });

    res.status(201).json({
      success: true,
      message: `RSVP confirmed (${status})`,
      data: { status, isRsvpd: true },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's RSVPs
// @route   GET /api/rsvps/my
// @access  Private
exports.getMyRSVPs = async (req, res, next) => {
  try {
    const rsvps = await RSVP.find({ user: req.user.id })
      .populate({
        path: 'event',
        populate: [
          { path: 'category', select: 'name icon color' },
          { path: 'ward', select: 'number name' },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: rsvps.length, data: rsvps });
  } catch (error) {
    next(error);
  }
};

// @desc    Check RSVP status for specific event
// @route   GET /api/rsvps/event/:eventId
// @access  Private
exports.checkEventRSVP = async (req, res, next) => {
  try {
    const rsvp = await RSVP.findOne({ user: req.user.id, event: req.params.eventId });
    res.status(200).json({
      success: true,
      data: {
        isRsvpd: !!rsvp,
        status: rsvp ? rsvp.status : null,
      },
    });
  } catch (error) {
    next(error);
  }
};
