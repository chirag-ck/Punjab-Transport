const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  busNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  driverName: {
    type: String,
    required: true,
    trim: true
  },
  driverPhone: {
    type: String,
    required: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  currentLocation: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'offline'],
    default: 'active'
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  currentPassengers: {
    type: Number,
    default: 0,
    min: 0
  },
  speed: {
    type: Number,
    default: 0
  },
  direction: {
    type: Number,
    min: 0,
    max: 360
  }
}, {
  timestamps: true
});

// Index for efficient location queries
busSchema.index({ 'currentLocation.latitude': 1, 'currentLocation.longitude': 1 });
busSchema.index({ routeId: 1, status: 1 });

module.exports = mongoose.model('Bus', busSchema);
