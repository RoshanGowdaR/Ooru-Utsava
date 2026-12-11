const mongoose = require('mongoose');

/**
 * Ward Model
 * Represents one of the 35 CMC wards of Hassan city.
 */
const wardSchema = new mongoose.Schema({
  number: {
    type: Number,
    required: [true, 'Ward number is required'],
    unique: true,
    min: [1, 'Ward number must be at least 1'],
    max: [35, 'Ward number cannot exceed 35'],
  },
  name: {
    type: String,
    required: [true, 'Ward name is required'],
    trim: true,
    maxlength: [150, 'Name cannot exceed 150 characters'],
  },
  area: {
    type: String,
    trim: true,
    maxlength: [200, 'Area description cannot exceed 200 characters'],
  },
  eventCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    default: [76.0996, 13.0073],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

module.exports = mongoose.model('Ward', wardSchema);
