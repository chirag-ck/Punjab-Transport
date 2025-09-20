import axios from 'axios';
import { fallbackRoutes, fallbackBuses, simulateBusMovement } from '../data/fallbackData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // Reduced timeout for faster fallback
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fallback data functions
const getFallbackData = async (apiCall, fallbackData) => {
  try {
    const response = await apiCall();
    return response;
  } catch (error) {
    console.warn('API call failed, using fallback data:', error.message);
    return { data: { data: fallbackData } };
  }
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Routes API
export const routesAPI = {
  getAll: () => getFallbackData(() => api.get('/routes'), fallbackRoutes),
  getById: (id) => getFallbackData(() => api.get(`/routes/${id}`), fallbackRoutes.find(r => r._id === id)),
  create: (data) => api.post('/routes', data),
  update: (id, data) => api.put(`/routes/${id}`, data),
  delete: (id) => api.delete(`/routes/${id}`),
  getAnalytics: (id) => api.get(`/routes/${id}/analytics`),
};

// Buses API
export const busesAPI = {
  getAll: () => getFallbackData(() => api.get('/buses'), simulateBusMovement(fallbackBuses)),
  getById: (id) => getFallbackData(() => api.get(`/buses/${id}`), fallbackBuses.find(b => b._id === id)),
  getByRoute: (routeId) => getFallbackData(
    () => api.get(`/buses/route/${routeId}`), 
    simulateBusMovement(fallbackBuses.filter(b => b.routeId._id === routeId))
  ),
  create: (data) => api.post('/buses', data),
  updateLocation: (id, data) => api.put(`/buses/${id}/location`, data),
  updateStatus: (id, data) => api.put(`/buses/${id}/status`, data),
  delete: (id) => api.delete(`/buses/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () => getFallbackData(() => api.get('/analytics/dashboard'), {
    totalRoutes: fallbackRoutes.length,
    activeBuses: fallbackBuses.filter(b => b.isOnline).length,
    totalPassengers: fallbackBuses.reduce((sum, bus) => sum + bus.currentPassengers, 0),
    avgSpeed: Math.round(fallbackBuses.reduce((sum, bus) => sum + bus.speed, 0) / fallbackBuses.length)
  }),
  getBusPerformance: () => api.get('/analytics/buses/performance'),
  getRouteAnalytics: () => api.get('/analytics/routes/analytics'),
  getAlerts: () => api.get('/analytics/alerts'),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
