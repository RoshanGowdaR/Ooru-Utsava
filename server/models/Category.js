const mongoose = require('mongoose');
const slugify = require('slugify');

/**
 * Category Model
 * Event categories like "Religious & Jatre", "Cultural & Arts", "Health Camps", etc.
 */
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  slug: {
    type: String,
    unique: true,
  },
  icon: {
    type: String, // Material Symbols icon name, e.g., "temple_hindu"
    default: 'category',
  },
  color: {
    type: String, // Tailwind color class suffix, e.g., "secondary", "tertiary"
    default: 'primary',
  },
  eventCount: {
    type: Number,
    default: 0,
    min: 0,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Auto-generate slug from name
categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Category', categorySchema);
