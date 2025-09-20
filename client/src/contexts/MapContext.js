import React, { createContext, useContext, useState } from 'react';

const MapContext = createContext();

export const useMap = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error('useMap must be used within a MapProvider');
  }
  return context;
};

export const MapProvider = ({ children }) => {
  const [mapInstance, setMapInstance] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);
  const [mapCenter, setMapCenter] = useState({
    lat: 30.7333,
    lng: 76.7794
  });
  const [mapZoom, setMapZoom] = useState(13);

  const setMap = (map) => {
    setMapInstance(map);
  };

  const updateMapCenter = (lat, lng, zoom = 13) => {
    setMapCenter({ lat, lng });
    setMapZoom(zoom);
    if (mapInstance) {
      mapInstance.setCenter({ lat, lng });
      mapInstance.setZoom(zoom);
    }
  };

  const clearSelection = () => {
    setSelectedRoute(null);
    setSelectedStop(null);
  };

  const value = {
    mapInstance,
    selectedRoute,
    selectedStop,
    mapCenter,
    mapZoom,
    setMap,
    updateMapCenter,
    setSelectedRoute,
    setSelectedStop,
    clearSelection
  };

  return (
    <MapContext.Provider value={value}>
      {children}
    </MapContext.Provider>
  );
};
