import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker, Tooltip, LayersControl, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom bus icon
const createBusIcon = (bus, isSelected = false) => {
  const size = isSelected ? 40 : 32;
  const color = bus.routeId?.color || '#3B82F6';
  const statusColor = bus.isOnline ? '#10B981' : '#EF4444';
  
  return L.divIcon({
    className: 'custom-bus-icon',
    html: `
      <div class="relative flex items-center justify-center" style="width: ${size}px; height: ${size}px;">
        <div class="w-full h-full rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg transform transition-all duration-300 ${
          isSelected ? 'scale-110 ring-4 ring-blue-300' : ''
        }" style="background-color: ${color};">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 17h2l.6.3a2 2 0 0 0 .4 2.7c-.1.1-.2.2-.3.3H2v-2.7l.6-.3H6"/>
            <path d="M6 17V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v13"/>
            <path d="M18 21h-8"/>
            <path d="M10 10h4"/>
            <path d="M2 17h2"/>
            <path d="M20 17h2"/>
            <circle cx="7" cy="17" r="2"/>
            <circle cx="17" cy="17" r="2"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-bold" 
             style="background-color: ${statusColor};">
          ${bus.busNumber}
        </div>
        ${bus.isOnline ? `
          <div class="absolute -bottom-1 -right-1 w-3 h-3 rounded-full animate-pulse" 
               style="background-color: ${statusColor};">
          </div>
        ` : ''}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
    popupAnchor: [0, -size/2]
  });
};

// Custom stop icon
const createStopIcon = (stop, routeColor = '#3B82F6', isNearest = false) => {
  const size = isNearest ? 36 : 28;
  
  return L.divIcon({
    className: 'custom-stop-icon',
    html: `
      <div class="relative flex items-center justify-center" style="width: ${size}px; height: ${size}px;">
        <div class="w-full h-full rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg ${
          isNearest ? 'ring-4 ring-purple-300 scale-110' : ''
        }" style="background-color: ${routeColor};">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 6h10"/>
            <path d="M10 12H8"/>
            <path d="M10 18H8"/>
            <path d="M18 4v16"/>
            <path d="M2 20h4"/>
            <path d="M2 16h4"/>
            <path d="M2 12h4"/>
            <path d="M2 8h4"/>
            <path d="M2 4h4"/>
            <path d="M20 8h2"/>
            <path d="M20 12h2"/>
            <path d="M20 16h2"/>
            <path d="M20 20h2"/>
          </svg>
        </div>
        ${isNearest ? `
          <div class="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-bold bg-purple-500">
            ★
          </div>
        ` : ''}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
    popupAnchor: [0, -size/2]
  });
};

// Custom user location icon
const createUserIcon = () => {
  return L.divIcon({
    className: 'custom-user-icon',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <div class="w-full h-full rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg bg-green-500 animate-pulse">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-400 animate-ping"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

// Bus marker component
const BusMarker = ({ bus, isSelected, onSelect }) => {
  const markerRef = useRef(null);
  
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setIcon(createBusIcon(bus, isSelected));
    }
  }, [bus, isSelected]);

  return (
    <Marker
      ref={markerRef}
      position={[bus.currentLocation.latitude, bus.currentLocation.longitude]}
      icon={createBusIcon(bus, isSelected)}
      eventHandlers={{
        click: () => onSelect && onSelect(bus)
      }}
    >
      <Popup>
        <div className="p-2 min-w-[200px]">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: bus.routeId?.color || '#3B82F6' }}></div>
            <h3 className="font-semibold text-gray-900">Bus {bus.busNumber}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              bus.isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {bus.isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p><strong>Driver:</strong> {bus.driverName}</p>
            <p><strong>Route:</strong> {bus.routeId?.routeNumber || 'N/A'}</p>
            <p><strong>Speed:</strong> {bus.speed} km/h</p>
            <p><strong>Passengers:</strong> {bus.currentPassengers}/{bus.capacity}</p>
            <p><strong>Phone:</strong> {bus.driverPhone}</p>
            <p><strong>Last Update:</strong> {new Date(bus.lastUpdated).toLocaleTimeString()}</p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

// Stop marker component
const StopMarker = ({ stop, routeColor, isNearest, onSelect }) => {
  return (
    <Marker
      position={[stop.latitude, stop.longitude]}
      icon={createStopIcon(stop, routeColor, isNearest)}
      eventHandlers={{
        click: () => onSelect && onSelect(stop)
      }}
    >
      <Popup>
        <div className="p-2 min-w-[180px]">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: routeColor }}></div>
            <h3 className="font-semibold text-gray-900">{stop.name}</h3>
            {isNearest && <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">Nearest</span>}
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <p><strong>ETA:</strong> {stop.estimatedTime} min</p>
            <p><strong>Sequence:</strong> {stop.sequence}</p>
            <p><strong>Coordinates:</strong> {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}</p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

// Map updater component
const MapUpdater = ({ 
  buses, 
  selectedRoute, 
  userLocation, 
  nearestStop, 
  selectedBus,
  onMapReady,
  onBusSelect,
  onStopSelect 
}) => {
  const map = useMap();
  const busMarkersRef = useRef({});
  const routePolylinesRef = useRef({});
  const userMarkerRef = useRef(null);
  const nearestStopMarkerRef = useRef(null);

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  // Update bus markers
  useEffect(() => {
    const currentBusIds = new Set(buses.map(b => b._id));
    
    // Remove old markers
    Object.keys(busMarkersRef.current).forEach(busId => {
      if (!currentBusIds.has(busId)) {
        map.removeLayer(busMarkersRef.current[busId]);
        delete busMarkersRef.current[busId];
      }
    });

    // Add/update new markers
    buses.forEach(bus => {
      if (bus.isOnline && bus.currentLocation) {
        const isSelected = selectedBus && selectedBus._id === bus._id;
        
        if (busMarkersRef.current[bus._id]) {
          busMarkersRef.current[bus._id].setLatLng([bus.currentLocation.latitude, bus.currentLocation.longitude]);
          busMarkersRef.current[bus._id].setIcon(createBusIcon(bus, isSelected));
        } else {
          const marker = L.marker([bus.currentLocation.latitude, bus.currentLocation.longitude], {
            icon: createBusIcon(bus, isSelected)
          }).addTo(map);
          
          marker.bindPopup(`
            <div class="p-2 min-w-[200px]">
              <div class="flex items-center space-x-2 mb-2">
                <div class="w-3 h-3 rounded-full" style="background-color: ${bus.routeId?.color || '#3B82F6'}"></div>
                <h3 class="font-semibold text-gray-900">Bus ${bus.busNumber}</h3>
                <span class="px-2 py-1 rounded-full text-xs font-medium ${bus.isOnline ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                  ${bus.isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <div class="space-y-1 text-sm text-gray-600">
                <p><strong>Driver:</strong> ${bus.driverName}</p>
                <p><strong>Route:</strong> ${bus.routeId?.routeNumber || 'N/A'}</p>
                <p><strong>Speed:</strong> ${bus.speed} km/h</p>
                <p><strong>Passengers:</strong> ${bus.currentPassengers}/${bus.capacity}</p>
                <p><strong>Phone:</strong> ${bus.driverPhone}</p>
                <p><strong>Last Update:</strong> ${new Date(bus.lastUpdated).toLocaleTimeString()}</p>
              </div>
            </div>
          `);
          
          marker.on('click', () => onBusSelect && onBusSelect(bus));
          busMarkersRef.current[bus._id] = marker;
        }
      }
    });
  }, [buses, selectedBus, map, onBusSelect]);

  // Update route polylines and stops
  useEffect(() => {
    // Clear existing polylines
    Object.values(routePolylinesRef.current).forEach(polyline => {
      map.removeLayer(polyline);
    });
    routePolylinesRef.current = {};

    if (selectedRoute && selectedRoute.stops && selectedRoute.stops.length > 0) {
      // Add route polyline
      const polylineCoords = selectedRoute.stops.map(stop => [stop.latitude, stop.longitude]);
      const polyline = L.polyline(polylineCoords, {
        color: selectedRoute.color || '#3B82F6',
        weight: 5,
        opacity: 0.8
      }).addTo(map);
      
      routePolylinesRef.current[selectedRoute._id] = polyline;

      // Add stop markers
      selectedRoute.stops.forEach((stop, index) => {
        const isNearest = nearestStop && nearestStop._id === stop._id;
        const stopIcon = createStopIcon(stop, selectedRoute.color, isNearest);
        
        const marker = L.marker([stop.latitude, stop.longitude], { icon: stopIcon }).addTo(map);
        marker.bindPopup(`
          <div class="p-2 min-w-[180px]">
            <div class="flex items-center space-x-2 mb-2">
              <div class="w-3 h-3 rounded-full" style="background-color: ${selectedRoute.color || '#3B82F6'}"></div>
              <h3 class="font-semibold text-gray-900">${stop.name}</h3>
              ${isNearest ? '<span class="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">Nearest</span>' : ''}
            </div>
            <div class="space-y-1 text-sm text-gray-600">
              <p><strong>ETA:</strong> ${stop.estimatedTime} min</p>
              <p><strong>Sequence:</strong> ${stop.sequence}</p>
              <p><strong>Coordinates:</strong> ${stop.latitude.toFixed(4)}, ${stop.longitude.toFixed(4)}</p>
            </div>
          </div>
        `);
        
        marker.on('click', () => onStopSelect && onStopSelect(stop));
      });

      // Fit map to route bounds
      map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
    }
  }, [selectedRoute, nearestStop, map, onStopSelect]);

  // Update user location marker
  useEffect(() => {
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
    }
    
    if (userLocation) {
      const userIcon = createUserIcon();
      userMarkerRef.current = L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon }).addTo(map);
      userMarkerRef.current.bindPopup(`
        <div class="p-2">
          <h3 class="font-semibold text-gray-900">Your Location</h3>
          <p class="text-sm text-gray-600">Lat: ${userLocation.latitude.toFixed(4)}</p>
          <p class="text-sm text-gray-600">Lng: ${userLocation.longitude.toFixed(4)}</p>
        </div>
      `).openPopup();
    }
  }, [userLocation, map]);

  return null;
};

// Main map component
const EnhancedLeafletMap = ({ 
  center = [30.7333, 76.7794], 
  zoom = 13, 
  buses = [], 
  selectedRoute = null, 
  userLocation = null, 
  nearestStop = null,
  selectedBus = null,
  onMapReady = () => {},
  onBusSelect = () => {},
  onStopSelect = () => {},
  onMapClick = () => {}
}) => {
  const [mapLoaded, setMapLoaded] = useState(false);

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full z-0"
        zoomControl={true}
        whenReady={() => setMapLoaded(true)}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        <MapUpdater 
          buses={buses}
          selectedRoute={selectedRoute}
          userLocation={userLocation}
          nearestStop={nearestStop}
          selectedBus={selectedBus}
          onMapReady={onMapReady}
          onBusSelect={onBusSelect}
          onStopSelect={onStopSelect}
        />
      </MapContainer>
      
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
          <div className="text-center">
            <div className="loading-dots mb-4">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <p className="text-gray-600">Loading interactive map...</p>
          </div>
        </div>
      )}
      
      {/* Map controls overlay */}
      <div className="absolute top-4 left-4 z-20 space-y-2">
        <div className="bg-white rounded-lg shadow-lg p-2">
          <div className="text-xs text-gray-600 mb-1">Map Controls</div>
          <div className="flex space-x-1">
            <button
              onClick={() => {
                if (userLocation) {
                  const map = window.mapInstance;
                  if (map) {
                    map.setView([userLocation.latitude, userLocation.longitude], 15);
                  }
                }
              }}
              className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              disabled={!userLocation}
            >
              My Location
            </button>
            <button
              onClick={() => {
                if (selectedRoute) {
                  const map = window.mapInstance;
                  if (map) {
                    const bounds = L.latLngBounds(selectedRoute.stops.map(s => [s.latitude, s.longitude]));
                    map.fitBounds(bounds, { padding: [20, 20] });
                  }
                }
              }}
              className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
              disabled={!selectedRoute}
            >
              Fit Route
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLeafletMap;
