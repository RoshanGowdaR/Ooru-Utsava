const mongoose = require('mongoose');

/**
 * RSVP Model
 * Tracks user attendance interest for events.
 * Compound index ensures one RSVP per user per event.
 */
const rsvpSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event is required'],
  },
  status: {
    type: String,
    enum: ['going', 'interested', 'cancelled'],
    default: 'going',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Ensure one RSVP per user per event
rsvpSchema.index({ user: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('RSVP', rsvpSchema);
