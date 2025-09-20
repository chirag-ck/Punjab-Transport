import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useMap } from '../contexts/MapContext';
import { useLanguage } from '../contexts/LanguageContext';
import { routesAPI, busesAPI } from '../services/api';
import EnhancedLeafletMap from '../components/EnhancedLeafletMap';
import { 
  MapPin, 
  Bus, 
  Clock, 
  Users, 
  Navigation, 
  RefreshCw,
  Filter,
  Search,
  ChevronDown,
  AlertCircle,
  X
} from 'lucide-react';
import { 
  formatTime, 
  formatDistance, 
  calculateDistance, 
  calculateETA,
  getRelativeTime,
  isLocationRecent,
  getBusStatusColor,
  getBusStatusText,
  formatPassengers,
  getCapacityPercentage,
  getCapacityColor
} from '../utils/helpers';

const CommuterView = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterOnline, setFilterOnline] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearestStop, setNearestStop] = useState(null);
  const [selectedBus, setSelectedBus] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  
  const { busLocations, joinRoute, leaveRoute } = useSocket();
  const { updateMapCenter } = useMap();
  const { t } = useLanguage();

  useEffect(() => {
    fetchRoutes();
    getUserLocation();
    
    // Set up real-time updates for fallback data
    const interval = setInterval(() => {
      if (selectedRoute) {
        fetchBusesForRoute(selectedRoute._id);
      }
    }, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, [selectedRoute]);

  useEffect(() => {
    if (selectedRoute) {
      fetchBusesForRoute(selectedRoute._id);
      joinRoute(selectedRoute._id);
    }
    return () => {
      if (selectedRoute) {
        leaveRoute(selectedRoute._id);
      }
    };
  }, [selectedRoute, joinRoute, leaveRoute]);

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

  const fetchRoutes = async () => {
    try {
      const response = await routesAPI.getAll();
      setRoutes(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedRoute(response.data.data[0]);
      }
    } catch (error) {
      console.error('Error fetching routes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBusesForRoute = async (routeId) => {
    try {
      const response = await busesAPI.getByRoute(routeId);
      setBuses(response.data.data);
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          updateMapCenter(location.lat, location.lng, 15);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const handleMapReady = (map) => {
    setMapInstance(map);
    window.mapInstance = map; // Store globally for controls
    console.log('Map is ready');
  };

  const handleMapClick = (latlng) => {
    console.log('Map clicked at:', latlng);
  };

  const handleBusSelect = (bus) => {
    setSelectedBus(bus);
    if (mapInstance) {
      mapInstance.setView([bus.currentLocation.latitude, bus.currentLocation.longitude], 16);
    }
  };

  const handleStopSelect = (stop) => {
    if (mapInstance) {
      mapInstance.setView([stop.latitude, stop.longitude], 16);
    }
  };

  const filteredBuses = buses.filter(bus => {
    const matchesSearch = bus.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bus.driverName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !filterOnline || bus.isOnline;
    return matchesSearch && matchesFilter;
  });

  const findNearestStop = () => {
    if (!userLocation || !selectedRoute) return;

    let nearest = null;
    let minDistance = Infinity;

    selectedRoute.stops.forEach(stop => {
      const distance = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        stop.location.latitude,
        stop.location.longitude
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearest = { ...stop, distance };
      }
    });

    setNearestStop(nearest);
  };

  useEffect(() => {
    if (userLocation && selectedRoute) {
      findNearestStop();
    }
  }, [userLocation, selectedRoute]);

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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col lg:flex-row h-screen">
        {/* Sidebar */}
        <div className="w-full lg:w-96 bg-white shadow-lg flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Track Your Bus
            </h1>
            
            {/* Route Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Route
              </label>
              <select
                value={selectedRoute?._id || ''}
                onChange={(e) => {
                  const route = routes.find(r => r._id === e.target.value);
                  setSelectedRoute(route);
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {routes.map(route => (
                  <option key={route._id} value={route._id}>
                    Route {route.routeNumber} - {route.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Search and Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search buses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>

              {showFilters && (
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={filterOnline}
                      onChange={(e) => setFilterOnline(e.target.checked)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">Show only online buses</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Nearest Stop Info */}
          {nearestStop && (
            <div className="p-4 bg-primary-50 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">Nearest Stop</h3>
              <p className="text-sm text-gray-600">{nearestStop.name}</p>
              <p className="text-sm text-primary-600">
                {formatDistance(nearestStop.distance)} away
              </p>
            </div>
          )}

          {/* Selected Bus Details */}
          {selectedBus && (
            <div className="p-4 bg-blue-50 border-b border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-blue-900">Selected Bus</h3>
                <button
                  onClick={() => setSelectedBus(null)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Bus className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">Bus {selectedBus.busNumber}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    selectedBus.isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedBus.isOnline ? t('buses.online') : t('buses.offline')}
                  </span>
                </div>
                <p><strong>{t('buses.driver')}:</strong> {selectedBus.driverName}</p>
                <p><strong>{t('buses.speed')}:</strong> {selectedBus.speed} km/h</p>
                <p><strong>{t('buses.passengers')}:</strong> {selectedBus.currentPassengers}/{selectedBus.capacity}</p>
                <p><strong>{t('buses.phone')}:</strong> {selectedBus.driverPhone}</p>
                <p><strong>{t('buses.lastUpdate')}:</strong> {formatTime(selectedBus.lastUpdated)}</p>
              </div>
            </div>
          )}

          {/* Bus List */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('tracking.buses')} ({filteredBuses.length})
              </h3>
              
              {filteredBuses.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Bus className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No buses found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredBuses.map(bus => (
                    <div
                      key={bus._id}
                      className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                        selectedBus && selectedBus._id === bus._id
                          ? 'border-blue-300 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                      onClick={() => handleBusSelect(bus)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getBusStatusColor(bus.status, bus.isOnline)}`} />
                          <span className="font-semibold text-gray-900">
                            Bus {bus.busNumber}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">
                          {getBusStatusText(bus.status, bus.isOnline)}
                        </span>
                      </div>

                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Driver: {bus.driverName}</p>
                        <p>Speed: {bus.speed} km/h</p>
                        <p className="flex items-center space-x-1">
                          <Users className="w-3 h-3" />
                          <span className={getCapacityColor(getCapacityPercentage(bus.currentPassengers, bus.capacity))}>
                            {formatPassengers(bus.currentPassengers, bus.capacity)}
                          </span>
                        </p>
                        {bus.isOnline && (
                          <p className="flex items-center space-x-1 text-xs text-gray-500">
                            <Clock className="w-3 h-3" />
                            <span>Updated {getRelativeTime(bus.currentLocation.lastUpdated)}</span>
                          </p>
                        )}
                      </div>

                      {!isLocationRecent(bus.currentLocation.lastUpdated) && (
                        <div className="mt-2 flex items-center space-x-1 text-xs text-warning-600">
                          <AlertCircle className="w-3 h-3" />
                          <span>Location may be outdated</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Refresh Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => selectedRoute && fetchBusesForRoute(selectedRoute._id)}
              className="w-full flex items-center justify-center space-x-2 bg-primary-500 text-white py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <EnhancedLeafletMap
            center={userLocation ? [userLocation.lat, userLocation.lng] : [30.7333, 76.7794]}
            zoom={15}
            buses={buses}
            selectedRoute={selectedRoute}
            userLocation={userLocation}
            nearestStop={nearestStop}
            selectedBus={selectedBus}
            onMapReady={handleMapReady}
            onBusSelect={handleBusSelect}
            onStopSelect={handleStopSelect}
            onMapClick={handleMapClick}
          />
        </div>
      </div>
    </div>
  );
};

export default CommuterView;