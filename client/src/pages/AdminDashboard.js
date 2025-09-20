import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { analyticsAPI, routesAPI, busesAPI } from '../services/api';
import { 
  Bus, 
  MapPin, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  RefreshCw,
  BarChart3,
  Activity,
  Navigation,
  Wifi,
  WifiOff
} from 'lucide-react';
import { 
  formatTime, 
  getRelativeTime, 
  calculateUtilizationRate,
  getUtilizationColor,
  getAlertSeverityColor,
  getBusStatusColor,
  getBusStatusText,
  formatPassengers,
  getCapacityPercentage,
  getCapacityColor
} from '../utils/helpers';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { connected, busLocations, joinAdmin } = useSocket();
  const [dashboardData, setDashboardData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    joinAdmin();
    fetchDashboardData();
    fetchAlerts();
    fetchRoutes();
    fetchBuses();
    
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchAlerts();
      setLastUpdated(new Date());
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [joinAdmin]);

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

  const fetchDashboardData = async () => {
    try {
      const response = await analyticsAPI.getDashboard();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await analyticsAPI.getAlerts();
      setAlerts(response.data.data.alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const fetchRoutes = async () => {
    try {
      const response = await routesAPI.getAll();
      setRoutes(response.data.data);
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  const fetchBuses = async () => {
    try {
      const response = await busesAPI.getAll();
      setBuses(response.data.data);
    } catch (error) {
      console.error('Error fetching buses:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    fetchDashboardData();
    fetchAlerts();
    fetchRoutes();
    fetchBuses();
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  const AlertCard = ({ alert }) => (
    <div className={`border-l-4 p-4 rounded-r-lg ${getAlertSeverityColor(alert.severity)}`}>
      <div className="flex items-start">
        <AlertTriangle className="w-5 h-5 mt-0.5 mr-3" />
        <div className="flex-1">
          <p className="text-sm font-medium">{alert.message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {getRelativeTime(alert.timestamp)}
          </p>
        </div>
      </div>
    </div>
  );

  if (loading && !dashboardData) {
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
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.username}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {connected ? (
                  <Wifi className="w-5 h-5 text-success-500" />
                ) : (
                  <WifiOff className="w-5 h-5 text-danger-500" />
                )}
                <span className="text-sm text-gray-600">
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <button
                onClick={refreshData}
                disabled={loading}
                className="flex items-center space-x-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        {dashboardData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Routes"
              value={dashboardData.overview.totalRoutes}
              icon={MapPin}
              color="bg-primary-500"
            />
            <StatCard
              title="Active Buses"
              value={dashboardData.overview.activeBuses}
              icon={Bus}
              color="bg-success-500"
              subtitle={`${dashboardData.overview.onlineBuses} online`}
            />
            <StatCard
              title="Total Passengers"
              value={dashboardData.overview.totalPassengers}
              icon={Users}
              color="bg-warning-500"
              subtitle={`Avg: ${dashboardData.overview.averagePassengers}`}
            />
            <StatCard
              title="Avg Speed"
              value={`${dashboardData.overview.averageSpeed} km/h`}
              icon={TrendingUp}
              color="bg-purple-500"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Alerts */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-warning-500" />
                  Alerts ({alerts.length})
                </h3>
              </div>
              <div className="p-6">
                {alerts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No alerts at the moment</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {alerts.slice(0, 5).map((alert, index) => (
                      <AlertCard key={index} alert={alert} />
                    ))}
                    {alerts.length > 5 && (
                      <p className="text-sm text-gray-500 text-center">
                        +{alerts.length - 5} more alerts
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Route Utilization */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-primary-500" />
                  Route Utilization
                </h3>
              </div>
              <div className="p-6">
                {dashboardData?.routeUtilization?.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No route data available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dashboardData?.routeUtilization?.map((route) => (
                      <div key={route.routeId} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900">
                              Route {route.routeNumber}
                            </h4>
                            <p className="text-sm text-gray-600">{route.routeName}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">
                              {route.onlineBuses}/{route.totalBuses} buses online
                            </p>
                            <p className={`text-sm font-medium ${getUtilizationColor(route.utilizationRate)}`}>
                              {route.utilizationRate}% utilization
                            </p>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${route.utilizationRate}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bus Status Table */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-success-500" />
                Bus Status
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Route
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Passengers
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Speed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Update
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {buses.slice(0, 10).map((bus) => (
                    <tr key={bus._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-3 h-3 rounded-full mr-3 ${getBusStatusColor(bus.status, bus.isOnline)}`} />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {bus.busNumber}
                            </div>
                            <div className="text-sm text-gray-500">
                              {bus.driverName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {bus.routeId?.routeNumber || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          bus.isOnline ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {getBusStatusText(bus.status, bus.isOnline)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1 text-gray-400" />
                          <span className={`text-sm ${getCapacityColor(getCapacityPercentage(bus.currentPassengers, bus.capacity))}`}>
                            {formatPassengers(bus.currentPassengers, bus.capacity)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {bus.speed} km/h
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getRelativeTime(bus.currentLocation?.lastUpdated || bus.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Last Updated */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Last updated: {getRelativeTime(lastUpdated)}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
