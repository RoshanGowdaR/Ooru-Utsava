const mongoose = require('mongoose');
const slugify = require('slugify');

/**
 * Festival Model
 * Represents multi-day festivals like Hasanamba Jatre, Dasara, Deepavali.
 * Contains day-wise schedule breakdown and facility information.
 */
const festivalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Festival name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    unique: true,
  },
  description: {
    type: String,
    required: [true, 'Festival description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
  },
  heroImage: {
    type: String,
    default: '',
  },
  gallery: [{
    type: String, // Cloudinary URLs
  }],
  location: {
    type: mongoose.Schema.Types.Mixed,
    default: 'Hassan City',
  },
  schedule: [{
    day: { type: mongoose.Schema.Types.Mixed }, // String or Number
    date: { type: Date },
    title: { type: String, trim: true },
    events: [{
      time: { type: String },
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      venue: { type: String, trim: true },
    }],
  }],
  history: {
    type: String,
    maxlength: [3000, 'History cannot exceed 3000 characters'],
  },
  significance: {
    type: String,
    maxlength: [3000, 'Significance cannot exceed 3000 characters'],
  },
  facilities: [String],
  relatedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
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

// Auto-generate slug from name before saving
festivalSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// Virtual: duration in days
festivalSchema.virtual('durationDays').get(function () {
  if (this.startDate && this.endDate) {
    const diffMs = this.endDate - this.startDate;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1;
  }
  return 1;
});

module.exports = mongoose.model('Festival', festivalSchema);
