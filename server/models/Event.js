const mongoose = require('mongoose');
const slugify = require('slugify');

/**
 * Event Model
 * Core entity — represents a community event in Hassan.
 * Uses GeoJSON Point for map location. Status tracks the approval pipeline.
 */
const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    unique: true,
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  ward: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ward',
    required: [true, 'Ward is required'],
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Organizer is required'],
  },
  organizerName: {
    type: String,
    trim: true,
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  endDate: {
    type: Date,
  },
  time: {
    type: String,
    required: [true, 'Event time is required'],
    trim: true,
  },
  endTime: {
    type: String,
    trim: true,
  },
  venue: {
    type: String,
    required: [true, 'Venue name is required'],
    trim: true,
    maxlength: [200, 'Venue cannot exceed 200 characters'],
  },
  address: {
    type: String,
    trim: true,
    maxlength: [500, 'Address cannot exceed 500 characters'],
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [76.0996, 13.0073], // Default: Hassan city center
    },
  },
  poster: {
    type: String, // Cloudinary URL
    default: '',
  },
  ticketType: {
    type: String,
    enum: ['free', 'paid'],
    default: 'free',
  },
  ticketPrice: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative'],
  },
  capacity: {
    type: Number,
    default: 0, // 0 = unlimited
  },
  rsvpCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  tags: [{
    type: String,
    trim: true,
  }],
  isFeatured: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Create 2dsphere index for geospatial queries
eventSchema.index({ location: '2dsphere' });

// Index for common queries
eventSchema.index({ status: 1, date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ ward: 1 });

// Auto-generate slug from title before saving
eventSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now().toString(36);
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
