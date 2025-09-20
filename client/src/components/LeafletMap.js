import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker, Tooltip, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const LeafletMap = ({ 
  center = [30.7333, 76.7794], 
  zoom = 13, 
  routes = [], 
  buses = [], 
  userLocation = null,
  onMapReady = () => {},
  onMapClick = () => {}
}) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current).setView(center, zoom);
    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    // Add user location if available
    if (userLocation) {
      const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: '<div class="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup('Your Location');
    }

    // Map click handler
    map.on('click', (e) => {
      onMapClick(e.latlng);
    });

    // Map ready callback
    onMapReady(map);
    setMapLoaded(true);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom, userLocation, onMapReady, onMapClick]);

  // Update routes
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;

    // Clear existing route markers
    markersRef.current.forEach(marker => {
      if (marker.type === 'route') {
        mapInstanceRef.current.removeLayer(marker.layer);
      }
    });
    markersRef.current = markersRef.current.filter(marker => marker.type !== 'route');

    // Add route stops
    routes.forEach(route => {
      if (route.stops && route.stops.length > 0) {
        // Add route polyline
        const routeCoords = route.stops.map(stop => [stop.location.latitude, stop.location.longitude]);
        const polyline = L.polyline(routeCoords, {
          color: route.color || '#3B82F6',
          weight: 4,
          opacity: 0.8
        }).addTo(mapInstanceRef.current);

        markersRef.current.push({
          type: 'route',
          layer: polyline,
          routeId: route._id
        });

        // Add stop markers
        route.stops.forEach((stop, index) => {
          const stopIcon = L.divIcon({
            className: 'route-stop-marker',
            html: `
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg" 
                   style="background-color: ${route.color || '#3B82F6'}">
                ${index + 1}
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
          });

          const marker = L.marker([stop.location.latitude, stop.location.longitude], { icon: stopIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup(`
              <div class="p-2">
                <h3 class="font-semibold text-gray-900">${stop.name}</h3>
                <p class="text-sm text-gray-600">Stop ${index + 1}</p>
                <p class="text-sm text-gray-600">ETA: ${stop.estimatedTime} min</p>
              </div>
            `);

          markersRef.current.push({
            type: 'route',
            layer: marker,
            routeId: route._id,
            stopId: stop._id
          });
        });
      }
    });
  }, [routes, mapLoaded]);

  // Update buses
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;

    // Clear existing bus markers
    markersRef.current.forEach(marker => {
      if (marker.type === 'bus') {
        mapInstanceRef.current.removeLayer(marker.layer);
      }
    });
    markersRef.current = markersRef.current.filter(marker => marker.type !== 'bus');

    // Add bus markers
    buses.forEach(bus => {
      if (bus.isOnline && bus.currentLocation) {
        const busIcon = L.divIcon({
          className: 'bus-marker',
          html: `
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg transform rotate-${bus.direction || 0}deg" 
                 style="background-color: ${bus.routeId?.color || '#3B82F6'}">
              🚌
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([bus.currentLocation.latitude, bus.currentLocation.longitude], { icon: busIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div class="p-2">
              <h3 class="font-semibold text-gray-900">Bus ${bus.busNumber}</h3>
              <p class="text-sm text-gray-600">Driver: ${bus.driverName}</p>
              <p class="text-sm text-gray-600">Speed: ${bus.speed} km/h</p>
              <p class="text-sm text-gray-600">Passengers: ${bus.currentPassengers}/${bus.capacity}</p>
              <p class="text-sm text-gray-600">Status: ${bus.isOnline ? 'Online' : 'Offline'}</p>
            </div>
          `);

        markersRef.current.push({
          type: 'bus',
          layer: marker,
          busId: bus._id
        });
      }
    });
  }, [buses, mapLoaded]);

  // Update map center when user location changes
  useEffect(() => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 15);
    }
  }, [userLocation]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="loading-dots mb-4">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeafletMap;
