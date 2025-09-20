const express = require('express');
const router = express.Router();
const Route = require('../models/Route');
const Bus = require('../models/Bus');
const { body, validationResult } = require('express-validator');

// Get all routes
router.get('/', async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true })
      .sort({ routeNumber: 1 })
      .select('-__v');
    
    res.json({
      success: true,
      data: routes,
      count: routes.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching routes',
      error: error.message
    });
  }
});

// Get single route with buses
router.get('/:routeId', async (req, res) => {
  try {
    const route = await Route.findById(req.params.routeId);
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Get active buses on this route
    const buses = await Bus.find({ 
      routeId: route._id, 
      status: 'active',
      isOnline: true 
    }).select('busNumber currentLocation speed direction currentPassengers isOnline');

    res.json({
      success: true,
      data: {
        ...route.toObject(),
        activeBuses: buses
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching route details',
      error: error.message
    });
  }
});

// Create new route
router.post('/', [
  body('routeNumber').notEmpty().withMessage('Route number is required'),
  body('name').notEmpty().withMessage('Route name is required'),
  body('stops').isArray({ min: 2 }).withMessage('At least 2 stops are required'),
  body('stops.*.name').notEmpty().withMessage('Stop name is required'),
  body('stops.*.location.latitude').isFloat().withMessage('Valid latitude is required'),
  body('stops.*.location.longitude').isFloat().withMessage('Valid longitude is required'),
  body('stops.*.sequence').isInt({ min: 1 }).withMessage('Valid sequence is required'),
  body('stops.*.estimatedTime').isInt({ min: 0 }).withMessage('Estimated time must be non-negative'),
  body('totalDistance').isFloat({ min: 0 }).withMessage('Total distance must be positive'),
  body('estimatedDuration').isInt({ min: 1 }).withMessage('Estimated duration must be positive')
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

    const route = new Route(req.body);
    await route.save();
    
    res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: route
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Route number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating route',
      error: error.message
    });
  }
});

// Update route
router.put('/:routeId', [
  body('name').optional().notEmpty().withMessage('Route name cannot be empty'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean')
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

    const route = await Route.findByIdAndUpdate(
      req.params.routeId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      message: 'Route updated successfully',
      data: route
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating route',
      error: error.message
    });
  }
});

// Delete route
router.delete('/:routeId', async (req, res) => {
  try {
    // Check if any buses are assigned to this route
    const busesOnRoute = await Bus.countDocuments({ routeId: req.params.routeId });
    
    if (busesOnRoute > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete route. ${busesOnRoute} bus(es) are assigned to this route.`
      });
    }

    const route = await Route.findByIdAndDelete(req.params.routeId);
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      message: 'Route deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting route',
      error: error.message
    });
  }
});

// Get route analytics
router.get('/:routeId/analytics', async (req, res) => {
  try {
    const route = await Route.findById(req.params.routeId);
    
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    // Get buses on this route
    const buses = await Bus.find({ routeId: route._id });
    
    // Calculate analytics
    const totalBuses = buses.length;
    const activeBuses = buses.filter(bus => bus.status === 'active').length;
    const onlineBuses = buses.filter(bus => bus.isOnline).length;
    const totalPassengers = buses.reduce((sum, bus) => sum + bus.currentPassengers, 0);
    
    // Calculate average speed
    const onlineBusesWithSpeed = buses.filter(bus => bus.isOnline && bus.speed > 0);
    const averageSpeed = onlineBusesWithSpeed.length > 0 
      ? onlineBusesWithSpeed.reduce((sum, bus) => sum + bus.speed, 0) / onlineBusesWithSpeed.length 
      : 0;

    res.json({
      success: true,
      data: {
        route: {
          id: route._id,
          routeNumber: route.routeNumber,
          name: route.name
        },
        analytics: {
          totalBuses,
          activeBuses,
          onlineBuses,
          totalPassengers,
          averageSpeed: Math.round(averageSpeed * 100) / 100,
          utilizationRate: totalBuses > 0 ? Math.round((activeBuses / totalBuses) * 100) : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching route analytics',
      error: error.message
    });
  }
});

module.exports = router;
