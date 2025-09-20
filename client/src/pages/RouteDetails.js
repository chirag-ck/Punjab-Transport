import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSocket } from '../contexts/SocketContext';
import { routesAPI, busesAPI } from '../services/api';
import { 
  MapPin, 
  Bus, 
  Clock, 
  Users, 
  Navigation, 
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Phone
} from 'lucide-react';
import { 
  formatTime, 
  formatDistance, 
  getRelativeTime,
  isLocationRecent,
  getBusStatusColor,
  getBusStatusText,
  formatPassengers,
  getCapacityPercentage,
  getCapacityColor,
  calculateDistance,
  calculateETA
} from '../utils/helpers';

const RouteDetails = () => {
  const { routeId } = useParams();
  const [route, setRoute] = useState(null);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStop, setSelectedStop] = useState(null);
  
  const { busLocations, joinRoute, leaveRoute } = useSocket();

  useEffect(() => {
    fetchRouteDetails();
    return () => {
      if (routeId) {
        leaveRoute(routeId);
      }
    };
  }, [routeId, leaveRoute]);

  useEffect(() => {
    if (routeId) {
      joinRoute(routeId);
    }
  }, [routeId, joinRoute]);

  useEffect(() => {
    // Update buses with real-time location data
    if (busLocations && buses.length > 0) {
      setBuses(prevBuses => 
        prevBuses.map(bus => {
          const locationData = busLocations[bus._id];
          if (locationData) {
            return {
              ...bus,
              currentLocation: locationData.location,
              speed: locationData.speed,
              direction: locationData.direction,
              currentPassengers: locationData.currentPassengers,
              isOnline: true,
              lastUpdated: locationData.timestamp
            };
          }
          return bus;
        })
      );
    }
  }, [busLocations]);

  const fetchRouteDetails = async () => {
    try {
      const [routeResponse, busesResponse] = await Promise.all([
        routesAPI.getById(routeId),
        busesAPI.getByRoute(routeId)
      ]);
      
      setRoute(routeResponse.data.data);
      setBuses(busesResponse.data.data);
    } catch (error) {
      console.error('Error fetching route details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNextStop = (bus) => {
    if (!bus.currentLocation || !route) return null;
    
    let nearestStop = null;
    let minDistance = Infinity;
    let nextStopIndex = -1;

    route.stops.forEach((stop, index) => {
      const distance = calculateDistance(
        bus.currentLocation.latitude,
        bus.currentLocation.longitude,
        stop.location.latitude,
        stop.location.longitude
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestStop = stop;
        nextStopIndex = index;
      }
    });

    // Return the next stop in sequence
    if (nextStopIndex >= 0 && nextStopIndex < route.stops.length - 1) {
      return {
        ...route.stops[nextStopIndex + 1],
        distance: minDistance
      };
    }
    
    return nearestStop ? { ...nearestStop, distance: minDistance } : null;
  };

  const getETA = (bus) => {
    const nextStop = getNextStop(bus);
    if (!nextStop || !bus.speed || bus.speed <= 0) return null;
    
    const eta = calculateETA(nextStop.distance, bus.speed);
    return eta;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-dots">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Route Not Found</h2>
          <p className="text-gray-600 mb-4">The requested route could not be found.</p>
          <Link
            to="/track"
            className="inline-flex items-center space-x-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Tracking</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <Link
                to="/track"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back</span>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Route {route.routeNumber}
                </h1>
                <p className="text-gray-600">{route.name}</p>
              </div>
            </div>
            <button
              onClick={fetchRouteDetails}
              className="flex items-center space-x-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Route Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Route Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Distance:</span>
                  <span className="font-medium">{formatDistance(route.totalDistance)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{formatTime(route.estimatedDuration)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Frequency:</span>
                  <span className="font-medium">{route.frequency} buses/hour</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Operating Hours:</span>
                  <span className="font-medium">{route.operatingHours.start} - {route.operatingHours.end}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stops:</span>
                  <span className="font-medium">{route.stops.length}</span>
                </div>
              </div>
            </div>

            {/* Stops List */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Stops</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {route.stops.map((stop, index) => (
                  <div
                    key={index}
                    className={`px-6 py-4 cursor-pointer hover:bg-gray-50 ${
                      selectedStop === index ? 'bg-primary-50 border-r-4 border-primary-500' : ''
                    }`}
                    onClick={() => setSelectedStop(selectedStop === index ? null : index)}
                  >
                    <div className="flex items-center">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3"
                        style={{ backgroundColor: route.color }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{stop.name}</h4>
                        <p className="text-sm text-gray-500">
                          ETA: {formatTime(stop.estimatedTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Buses */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Active Buses ({buses.length})
                </h3>
              </div>
              <div className="p-6">
                {buses.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Bus className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No buses currently on this route</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {buses.map(bus => {
                      const nextStop = getNextStop(bus);
                      const eta = getETA(bus);
                      
                      return (
                        <div
                          key={bus._id}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-3 h-3 rounded-full ${getBusStatusColor(bus.status, bus.isOnline)}`} />
                              <h4 className="font-semibold text-gray-900">
                                Bus {bus.busNumber}
                              </h4>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                bus.isOnline ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {getBusStatusText(bus.status, bus.isOnline)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-500">
                              {getRelativeTime(bus.currentLocation?.lastUpdated || bus.updatedAt)}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Driver</p>
                              <p className="font-medium text-gray-900">{bus.driverName}</p>
                              <p className="text-sm text-gray-500 flex items-center">
                                <Phone className="w-3 h-3 mr-1" />
                                {bus.driverPhone}
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-gray-600 mb-1">Passengers</p>
                              <p className={`font-medium ${getCapacityColor(getCapacityPercentage(bus.currentPassengers, bus.capacity))}`}>
                                {formatPassengers(bus.currentPassengers, bus.capacity)}
                              </p>
                              <p className="text-sm text-gray-500">
                                {getCapacityPercentage(bus.currentPassengers, bus.capacity)}% capacity
                              </p>
                            </div>

                            <div>
                              <p className="text-sm text-gray-600 mb-1">Speed</p>
                              <p className="font-medium text-gray-900 flex items-center">
                                <Navigation className="w-4 h-4 mr-1" />
                                {bus.speed} km/h
                              </p>
                              {nextStop && (
                                <p className="text-sm text-gray-500">
                                  Next: {nextStop.name}
                                </p>
                              )}
                            </div>
                          </div>

                          {nextStop && eta && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <MapPin className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm text-gray-600">
                                    Next stop: {nextStop.name}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Clock className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm font-medium text-gray-900">
                                    ETA: {formatTime(eta)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {!isLocationRecent(bus.currentLocation?.lastUpdated) && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <div className="flex items-center space-x-2 text-warning-600">
                                <AlertCircle className="w-4 h-4" />
                                <span className="text-sm">Location may be outdated</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteDetails;
