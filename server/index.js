const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const connectDB = require('./config/database');

// Import routes
const busRoutes = require('./routes/buses');
const routeRoutes = require('./routes/routes');
const { router: authRoutes, verifyToken } = require('./routes/auth');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Transport Tracker API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Join route-specific rooms for targeted updates
  socket.on('join-route', (routeId) => {
    socket.join(`route-${routeId}`);
    console.log(`Client ${socket.id} joined route ${routeId}`);
  });

  // Leave route room
  socket.on('leave-route', (routeId) => {
    socket.leave(`route-${routeId}`);
    console.log(`Client ${socket.id} left route ${routeId}`);
  });

  // Join admin dashboard room
  socket.on('join-admin', () => {
    socket.join('admin-dashboard');
    console.log(`Admin client ${socket.id} joined dashboard`);
  });

  // Handle bus location updates from drivers
  socket.on('bus-location-update', (data) => {
    // Broadcast to all clients monitoring this route
    socket.to(`route-${data.routeId}`).emit('busLocationUpdate', data);
    
    // Also broadcast to admin dashboard
    socket.to('admin-dashboard').emit('busLocationUpdate', data);
  });

  // Handle bus status updates
  socket.on('bus-status-update', (data) => {
    // Broadcast to admin dashboard
    socket.to('admin-dashboard').emit('busStatusUpdate', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚌 Transport Tracker Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 WebSocket server ready for real-time updates`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = { app, io };
