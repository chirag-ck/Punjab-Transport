const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  sequence: {
    type: Number,
    required: true
  },
  estimatedTime: {
    type: Number, // in minutes from start
    required: true
  }
});

const routeSchema = new mongoose.Schema({
  routeNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  stops: [stopSchema],
  totalDistance: {
    type: Number, // in kilometers
    required: true
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true
  },
  frequency: {
    type: Number, // buses per hour
    default: 4
  },
  operatingHours: {
    start: {
      type: String,
      required: true,
      default: '06:00'
    },
    end: {
      type: String,
      required: true,
      default: '22:00'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: '#3B82F6'
  }
}, {
  timestamps: true
});

// Index for efficient route queries
routeSchema.index({ routeNumber: 1, isActive: 1 });

module.exports = mongoose.model('Route', routeSchema);
