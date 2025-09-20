import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [busLocations, setBusLocations] = useState({});
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnected(false);
    });

    // Listen for bus location updates
    newSocket.on('busLocationUpdate', (data) => {
      setBusLocations(prev => ({
        ...prev,
        [data.busId]: {
          ...data,
          timestamp: new Date()
        }
      }));
    });

    // Listen for bus status updates
    newSocket.on('busStatusUpdate', (data) => {
      setBusLocations(prev => ({
        ...prev,
        [data.busId]: {
          ...prev[data.busId],
          ...data,
          timestamp: new Date()
        }
      }));
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const joinRoute = (routeId) => {
    if (socket) {
      socket.emit('join-route', routeId);
    }
  };

  const leaveRoute = (routeId) => {
    if (socket) {
      socket.emit('leave-route', routeId);
    }
  };

  const joinAdmin = () => {
    if (socket) {
      socket.emit('join-admin');
    }
  };

  const emitBusLocationUpdate = (data) => {
    if (socket) {
      socket.emit('bus-location-update', data);
    }
  };

  const emitBusStatusUpdate = (data) => {
    if (socket) {
      socket.emit('bus-status-update', data);
    }
  };

  const value = {
    socket,
    connected,
    busLocations,
    alerts,
    joinRoute,
    leaveRoute,
    joinAdmin,
    emitBusLocationUpdate,
    emitBusStatusUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
