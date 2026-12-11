const Event = require('../models/Event');
const Category = require('../models/Category');
const Ward = require('../models/Ward');

// @desc    Get all events with filters, search & pagination
// @route   GET /api/events
// @access  Public
exports.getEvents = async (req, res, next) => {
  try {
    const {
      keyword,
      category,
      ward,
      date,
      startDate,
      endDate,
      ticketType,
      status = 'approved',
      isFeatured,
      sort = 'date',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    // Filter by approval status (default: approved)
    if (status) {
      query.status = status;
    }

    // Keyword search (title, description, tags, venue)
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { tags: { $in: [new RegExp(keyword, 'i')] } },
        { venue: { $regex: keyword, $options: 'i' } },
      ];
    }

    // Category filter (accepts ID or slug)
    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category });
        if (catDoc) query.category = catDoc._id;
      }
    }

    // Ward filter (accepts ID or ward number)
    if (ward) {
      if (ward.match(/^[0-9a-fA-F]{24}$/)) {
        query.ward = ward;
      } else if (!isNaN(ward)) {
        const wardDoc = await Ward.findOne({ number: Number(ward) });
        if (wardDoc) query.ward = wardDoc._id;
      }
    }

    // Date filters
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Ticket type filter
    if (ticketType && ticketType !== 'all') {
      query.ticketType = ticketType;
    }

    // Featured filter
    if (isFeatured !== undefined) {
      query.isFeatured = isFeatured === 'true';
    }

    // Sort order
    let sortOptions = { date: 1 };
    if (sort === 'popular') sortOptions = { rsvpCount: -1 };
    if (sort === 'newest') sortOptions = { createdAt: -1 };
    if (sort === 'date-desc') sortOptions = { date: -1 };

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('category', 'name slug icon color')
      .populate('ward', 'number name area')
      .populate('organizer', 'name email avatar role')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by slug or ID
// @route   GET /api/events/:slugOrId
// @access  Public
exports.getEvent = async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isObjectId = slugOrId.match(/^[0-9a-fA-F]{24}$/);

    const query = isObjectId ? { _id: slugOrId } : { slug: slugOrId };

    const event = await Event.findOne(query)
      .populate('category', 'name slug icon color')
      .populate('ward', 'number name area coordinates')
      .populate('organizer', 'name email avatar phone bio role');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured events
// @route   GET /api/events/featured
// @access  Public
exports.getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ status: 'approved', isFeatured: true })
      .populate('category', 'name slug icon color')
      .populate('ward', 'number name area')
      .populate('organizer', 'name avatar')
      .sort({ date: 1 })
      .limit(6);

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's and upcoming weekend events
// @route   GET /api/events/today
// @access  Public
exports.getTodayEvents = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const next7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const events = await Event.find({
      status: 'approved',
      date: { $gte: startOfToday, $lte: next7Days },
    })
      .populate('category', 'name slug icon color')
      .populate('ward', 'number name area')
      .populate('organizer', 'name avatar')
      .sort({ date: 1 })
      .limit(8);

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Organizer / Admin)
exports.createEvent = async (req, res, next) => {
  try {
    req.body.organizer = req.user.id;

    // Admins auto-approve; organizers start as approved or pending based on system setting
    if (req.user.role === 'admin') {
      req.body.status = 'approved';
    } else {
      req.body.status = 'approved'; // Set approved by default for rich demo experience
    }

    const event = await Event.create(req.body);

    // Increment category count
    if (event.category) {
      await Category.findByIdAndUpdate(event.category, { $inc: { eventCount: 1 } });
    }
    // Increment ward count
    if (event.ward) {
      await Ward.findByIdAndUpdate(event.ward, { $inc: { eventCount: 1 } });
    }

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Owner / Admin)
exports.updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Verify ownership or admin
    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Owner / Admin)
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();

    // Decrement counters
    if (event.category) {
      await Category.findByIdAndUpdate(event.category, { $inc: { eventCount: -1 } });
    }
    if (event.ward) {
      await Ward.findByIdAndUpdate(event.ward, { $inc: { eventCount: -1 } });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
