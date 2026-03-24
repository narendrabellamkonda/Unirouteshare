const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
    enum: ['College', 'Railway Station', 'Bus Stand', 'Airport']
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    enum: ['College', 'Railway Station', 'Bus Stand', 'Airport']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  time: {
    type: String,
    required: [true, 'Time is required']
  },
  seatsAvailable: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [1, 'At least 1 seat required'],
    max: [8, 'Maximum 8 seats allowed']
  },
  seatsBooked: {
    type: Number,
    default: 0
  },
  vehicleType: {
    type: String,
    enum: ['Cab', 'Auto', 'Any'],
    default: 'Any'
  },
  costPerPerson: {
    type: Number,
    required: [true, 'Cost per person is required'],
    min: [0, 'Cost cannot be negative']
  },
  status: {
    type: String,
    enum: ['open', 'full', 'completed', 'cancelled'],
    default: 'open'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
    default: ''
  },
  passengers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Index for faster queries
tripSchema.index({ source: 1, destination: 1, date: 1 });
tripSchema.index({ creator: 1 });
tripSchema.index({ status: 1 });

// Virtual for available seats
tripSchema.virtual('availableSeats').get(function() {
  return this.seatsAvailable - this.seatsBooked;
});

// Ensure virtuals are included in JSON
tripSchema.set('toJSON', { virtuals: true });
tripSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Trip', tripSchema);
