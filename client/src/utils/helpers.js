// Format time in minutes to readable format
export const formatTime = (minutes) => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

// Format distance in kilometers
export const formatDistance = (km) => {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
};

// Format speed in km/h
export const formatSpeed = (kmh) => {
  return `${Math.round(kmh)} km/h`;
};

// Calculate distance between two coordinates (Haversine formula)
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Calculate ETA based on distance and speed
export const calculateETA = (distance, speed) => {
  if (speed <= 0) return null;
  const timeInHours = distance / speed;
  return Math.round(timeInHours * 60); // Return in minutes
};

// Get relative time string
export const getRelativeTime = (date) => {
  const now = new Date();
  const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}d ago`;
  }
};

// Check if location is recent (within 5 minutes)
export const isLocationRecent = (lastUpdated) => {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return new Date(lastUpdated) > fiveMinutesAgo;
};

// Get bus status color
export const getBusStatusColor = (status, isOnline) => {
  if (!isOnline) return 'bg-gray-400';
  switch (status) {
    case 'active':
      return 'bg-success-500';
    case 'maintenance':
      return 'bg-warning-500';
    case 'inactive':
      return 'bg-gray-500';
    default:
      return 'bg-gray-400';
  }
};

// Get bus status text
export const getBusStatusText = (status, isOnline) => {
  if (!isOnline) return 'Offline';
  switch (status) {
    case 'active':
      return 'Active';
    case 'maintenance':
      return 'Maintenance';
    case 'inactive':
      return 'Inactive';
    default:
      return 'Unknown';
  }
};

// Format passenger count
export const formatPassengers = (current, capacity) => {
  return `${current}/${capacity}`;
};

// Get capacity percentage
export const getCapacityPercentage = (current, capacity) => {
  return Math.round((current / capacity) * 100);
};

// Get capacity color based on percentage
export const getCapacityColor = (percentage) => {
  if (percentage >= 90) return 'text-danger-500';
  if (percentage >= 70) return 'text-warning-500';
  return 'text-success-500';
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Generate route color class
export const getRouteColorClass = (routeNumber) => {
  const routeMap = {
    'R001': 'route-r001',
    'R002': 'route-r002',
    'R003': 'route-r003',
  };
  return routeMap[routeNumber] || 'bg-gray-500';
};

// Validate coordinates
export const isValidCoordinate = (lat, lng) => {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

// Format phone number
export const formatPhoneNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{2})(\d{5})(\d{5})$/);
  if (match) {
    return `+${match[1]}-${match[2]}-${match[3]}`;
  }
  return phone;
};

// Get alert severity color
export const getAlertSeverityColor = (severity) => {
  switch (severity) {
    case 'error':
      return 'text-danger-500 bg-danger-50 border-danger-200';
    case 'warning':
      return 'text-warning-500 bg-warning-50 border-warning-200';
    case 'info':
      return 'text-primary-500 bg-primary-50 border-primary-200';
    default:
      return 'text-gray-500 bg-gray-50 border-gray-200';
  }
};

// Calculate utilization rate
export const calculateUtilizationRate = (active, total) => {
  if (total === 0) return 0;
  return Math.round((active / total) * 100);
};

// Get utilization color
export const getUtilizationColor = (rate) => {
  if (rate >= 80) return 'text-success-500';
  if (rate >= 60) return 'text-warning-500';
  return 'text-danger-500';
};
