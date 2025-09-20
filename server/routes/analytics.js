const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const Route = require('../models/Route');
const { verifyToken } = require('./auth');

// Get overall dashboard analytics
router.get('/dashboard', verifyToken, async (req, res) => {
  try {
    // Get total counts
    const totalRoutes = await Route.countDocuments({ isActive: true });
    const totalBuses = await Bus.countDocuments();
    const activeBuses = await Bus.countDocuments({ status: 'active' });
    const onlineBuses = await Bus.countDocuments({ isOnline: true });
    
    // Get passenger statistics
    const buses = await Bus.find({ isOnline: true });
    const totalPassengers = buses.reduce((sum, bus) => sum + bus.currentPassengers, 0);
    const averagePassengers = buses.length > 0 ? Math.round(totalPassengers / buses.length) : 0;
    
    // Get speed statistics
    const busesWithSpeed = buses.filter(bus => bus.speed > 0);
    const averageSpeed = busesWithSpeed.length > 0 
      ? busesWithSpeed.reduce((sum, bus) => sum + bus.speed, 0) / busesWithSpeed.length 
      : 0;
    
    // Get route utilization
    const routes = await Route.find({ isActive: true });
    const routeUtilization = await Promise.all(
      routes.map(async (route) => {
        const busesOnRoute = await Bus.countDocuments({ routeId: route._id, status: 'active' });
        return {
          routeId: route._id,
          routeNumber: route.routeNumber,
          routeName: route.name,
          totalBuses: busesOnRoute,
          onlineBuses: await Bus.countDocuments({ routeId: route._id, isOnline: true }),
          utilizationRate: busesOnRoute > 0 ? Math.round((await Bus.countDocuments({ routeId: route._id, isOnline: true }) / busesOnRoute) * 100) : 0
        };
      })
    );

    // Get recent activity (buses updated in last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentActivity = await Bus.countDocuments({
      'currentLocation.lastUpdated': { $gte: oneHourAgo }
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalRoutes,
          totalBuses,
          activeBuses,
          onlineBuses,
          totalPassengers,
          averagePassengers,
          averageSpeed: Math.round(averageSpeed * 100) / 100,
          recentActivity
        },
        routeUtilization,
        systemHealth: {
          onlineRate: totalBuses > 0 ? Math.round((onlineBuses / totalBuses) * 100) : 0,
          activeRate: totalBuses > 0 ? Math.round((activeBuses / totalBuses) * 100) : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard analytics',
      error: error.message
    });
  }
});

// Get bus performance analytics
router.get('/buses/performance', verifyToken, async (req, res) => {
  try {
    const buses = await Bus.find({ status: 'active' })
      .populate('routeId', 'routeNumber name')
      .select('busNumber routeId currentLocation speed currentPassengers isOnline status');

    const performanceData = buses.map(bus => ({
      busId: bus._id,
      busNumber: bus.busNumber,
      route: bus.routeId ? {
        routeNumber: bus.routeId.routeNumber,
        name: bus.routeId.name
      } : null,
      isOnline: bus.isOnline,
      speed: bus.speed,
      passengers: bus.currentPassengers,
      lastUpdate: bus.currentLocation.lastUpdated,
      status: bus.status
    }));

    // Calculate performance metrics
    const onlineBuses = performanceData.filter(bus => bus.isOnline);
    const averageSpeed = onlineBuses.length > 0 
      ? onlineBuses.reduce((sum, bus) => sum + bus.speed, 0) / onlineBuses.length 
      : 0;
    
    const totalPassengers = performanceData.reduce((sum, bus) => sum + bus.passengers, 0);
    const averagePassengers = performanceData.length > 0 ? totalPassengers / performanceData.length : 0;

    res.json({
      success: true,
      data: {
        buses: performanceData,
        metrics: {
          totalBuses: performanceData.length,
          onlineBuses: onlineBuses.length,
          averageSpeed: Math.round(averageSpeed * 100) / 100,
          totalPassengers,
          averagePassengers: Math.round(averagePassengers * 100) / 100
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bus performance analytics',
      error: error.message
    });
  }
});

// Get route analytics
router.get('/routes/analytics', verifyToken, async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true });
    
    const routeAnalytics = await Promise.all(
      routes.map(async (route) => {
        const buses = await Bus.find({ routeId: route._id });
        const activeBuses = buses.filter(bus => bus.status === 'active');
        const onlineBuses = buses.filter(bus => bus.isOnline);
        
        const totalPassengers = buses.reduce((sum, bus) => sum + bus.currentPassengers, 0);
        const averageSpeed = onlineBuses.length > 0 
          ? onlineBuses.reduce((sum, bus) => sum + bus.speed, 0) / onlineBuses.length 
          : 0;

        return {
          routeId: route._id,
          routeNumber: route.routeNumber,
          routeName: route.name,
          totalBuses: buses.length,
          activeBuses: activeBuses.length,
          onlineBuses: onlineBuses.length,
          totalPassengers,
          averageSpeed: Math.round(averageSpeed * 100) / 100,
          utilizationRate: buses.length > 0 ? Math.round((activeBuses.length / buses.length) * 100) : 0,
          onlineRate: buses.length > 0 ? Math.round((onlineBuses.length / buses.length) * 100) : 0
        };
      })
    );

    res.json({
      success: true,
      data: routeAnalytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching route analytics',
      error: error.message
    });
  }
});

// Get real-time alerts
router.get('/alerts', verifyToken, async (req, res) => {
  try {
    const alerts = [];
    
    // Check for offline buses
    const offlineBuses = await Bus.find({ 
      status: 'active', 
      isOnline: false,
      'currentLocation.lastUpdated': { $lt: new Date(Date.now() - 5 * 60 * 1000) } // 5 minutes ago
    }).populate('routeId', 'routeNumber name');

    offlineBuses.forEach(bus => {
      alerts.push({
        type: 'offline',
        severity: 'warning',
        message: `Bus ${bus.busNumber} on Route ${bus.routeId.routeNumber} is offline`,
        busId: bus._id,
        routeId: bus.routeId._id,
        timestamp: new Date()
      });
    });

    // Check for delayed buses (speed < 5 km/h for more than 10 minutes)
    const delayedBuses = await Bus.find({
      status: 'active',
      isOnline: true,
      speed: { $lt: 5 },
      'currentLocation.lastUpdated': { $lt: new Date(Date.now() - 10 * 60 * 1000) } // 10 minutes ago
    }).populate('routeId', 'routeNumber name');

    delayedBuses.forEach(bus => {
      alerts.push({
        type: 'delay',
        severity: 'info',
        message: `Bus ${bus.busNumber} on Route ${bus.routeId.routeNumber} appears to be delayed`,
        busId: bus._id,
        routeId: bus.routeId._id,
        timestamp: new Date()
      });
    });

    // Check for overcrowded buses
    const overcrowdedBuses = await Bus.find({
      status: 'active',
      isOnline: true,
      $expr: { $gte: ['$currentPassengers', { $multiply: ['$capacity', 0.9] }] } // 90% capacity
    }).populate('routeId', 'routeNumber name');

    overcrowdedBuses.forEach(bus => {
      alerts.push({
        type: 'overcrowded',
        severity: 'warning',
        message: `Bus ${bus.busNumber} on Route ${bus.routeId.routeNumber} is overcrowded (${bus.currentPassengers}/${bus.capacity})`,
        busId: bus._id,
        routeId: bus.routeId._id,
        timestamp: new Date()
      });
    });

    // Sort alerts by severity and timestamp
    const severityOrder = { 'error': 0, 'warning': 1, 'info': 2 };
    alerts.sort((a, b) => {
      if (severityOrder[a.severity] !== severityOrder[b.severity]) {
        return severityOrder[a.severity] - severityOrder[b.severity];
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

    res.json({
      success: true,
      data: {
        alerts,
        count: alerts.length,
        criticalCount: alerts.filter(a => a.severity === 'error').length,
        warningCount: alerts.filter(a => a.severity === 'warning').length,
        infoCount: alerts.filter(a => a.severity === 'info').length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching alerts',
      error: error.message
    });
  }
});

module.exports = router;
