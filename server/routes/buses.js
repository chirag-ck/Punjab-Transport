const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const { body, validationResult } = require('express-validator');

// Get all buses with their current locations
router.get('/', async (req, res) => {
  try {
    const buses = await Bus.find({ status: 'active' })
      .populate('routeId', 'routeNumber name color')
      .select('-__v');
    
    res.json({
      success: true,
      data: buses,
      count: buses.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching buses',
      error: error.message
    });
  }
});

// Get buses by route
router.get('/route/:routeId', async (req, res) => {
  try {
    const { routeId } = req.params;
    const buses = await Bus.find({ 
      routeId, 
      status: 'active',
      isOnline: true 
    }).populate('routeId', 'routeNumber name color stops');
    
    res.json({
      success: true,
      data: buses,
      count: buses.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching buses for route',
      error: error.message
    });
  }
});

// Get single bus details
router.get('/:busId', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.busId)
      .populate('routeId', 'routeNumber name stops color');
    
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }
    
    res.json({
      success: true,
      data: bus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bus details',
      error: error.message
    });
  }
});

// Register new bus
router.post('/', [
  body('busNumber').notEmpty().withMessage('Bus number is required'),
  body('routeId').isMongoId().withMessage('Valid route ID is required'),
  body('driverName').notEmpty().withMessage('Driver name is required'),
  body('driverPhone').isMobilePhone().withMessage('Valid phone number is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('currentLocation.latitude').isFloat().withMessage('Valid latitude is required'),
  body('currentLocation.longitude').isFloat().withMessage('Valid longitude is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Check if route exists
    const route = await Route.findById(req.body.routeId);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    const bus = new Bus(req.body);
    await bus.save();
    
    await bus.populate('routeId', 'routeNumber name color');
    
    res.status(201).json({
      success: true,
      message: 'Bus registered successfully',
      data: bus
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Bus number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error registering bus',
      error: error.message
    });
  }
});

// Update bus location
router.put('/:busId/location', [
  body('latitude').isFloat().withMessage('Valid latitude is required'),
  body('longitude').isFloat().withMessage('Valid longitude is required'),
  body('speed').optional().isFloat({ min: 0 }).withMessage('Speed must be non-negative'),
  body('direction').optional().isFloat({ min: 0, max: 360 }).withMessage('Direction must be between 0-360'),
  body('currentPassengers').optional().isInt({ min: 0 }).withMessage('Passenger count must be non-negative')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { busId } = req.params;
    const { latitude, longitude, speed, direction, currentPassengers } = req.body;

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    // Update location and related data
    bus.currentLocation = {
      latitude,
      longitude,
      lastUpdated: new Date()
    };
    
    if (speed !== undefined) bus.speed = speed;
    if (direction !== undefined) bus.direction = direction;
    if (currentPassengers !== undefined) bus.currentPassengers = currentPassengers;
    
    bus.isOnline = true;
    await bus.save();

    // Emit real-time update via WebSocket
    req.app.get('io').emit('busLocationUpdate', {
      busId: bus._id,
      busNumber: bus.busNumber,
      location: bus.currentLocation,
      speed: bus.speed,
      direction: bus.direction,
      currentPassengers: bus.currentPassengers,
      routeId: bus.routeId
    });

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: {
        busId: bus._id,
        location: bus.currentLocation,
        speed: bus.speed,
        direction: bus.direction,
        currentPassengers: bus.currentPassengers
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating bus location',
      error: error.message
    });
  }
});

// Update bus status
router.put('/:busId/status', [
  body('status').isIn(['active', 'inactive', 'maintenance', 'offline']).withMessage('Invalid status'),
  body('isOnline').optional().isBoolean().withMessage('isOnline must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { busId } = req.params;
    const { status, isOnline } = req.body;

    const bus = await Bus.findByIdAndUpdate(
      busId,
      { status, isOnline },
      { new: true }
    ).populate('routeId', 'routeNumber name color');

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    res.json({
      success: true,
      message: 'Bus status updated successfully',
      data: bus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating bus status',
      error: error.message
    });
  }
});

// Delete bus
router.delete('/:busId', async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.busId);
    
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    res.json({
      success: true,
      message: 'Bus deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting bus',
      error: error.message
    });
  }
});

module.exports = router;
