# Smart Transport Tracker

Real-Time Public Transport Tracking for Small Cities - Smart India Hackathon SIH25013

A comprehensive full-stack web application for tracking public transport buses in real-time, built for the Government of Punjab's transportation and logistics needs.

## 🚌 Features

### For Commuters
- **Real-time Bus Tracking**: Live location updates with accurate ETAs
- **Route Information**: Complete route details with stops and schedules
- **Mobile Optimized**: Responsive design for mobile devices
- **Offline Support**: Works with poor internet connectivity
- **Interactive Maps**: Google Maps integration for visual tracking

### For Administrators
- **Fleet Management**: Monitor all buses and their status
- **Analytics Dashboard**: Comprehensive performance metrics
- **Real-time Alerts**: Notifications for delays, offline buses, and overcrowding
- **Route Management**: Add, edit, and manage bus routes
- **Passenger Analytics**: Track passenger counts and capacity utilization

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** for database
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **Mongoose** for ODM

### Frontend
- **React.js** with modern hooks
- **Tailwind CSS** for styling
- **Leaflet/OpenStreetMap** for mapping (no API key required)
- **Socket.IO Client** for real-time updates
- **Axios** for API calls

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- No API keys required! (Uses free OpenStreetMap)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-transport-tracker
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/transport-tracker
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   ```

   Create a `.env` file in the `client` directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SERVER_URL=http://localhost:5000
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Seed sample data**
   ```bash
   cd server
   npm run seed
   ```

6. **Start the application**
   ```bash
   # From the root directory
   npm start
   ```

   This will start both the backend server (port 5000) and frontend client (port 3000).

### Alternative: Start services separately

**Backend only:**
```bash
cd server
npm install
npm start
```

**Frontend only:**
```bash
cd client
npm install
npm start
```

## 📱 Usage

### For Commuters
1. Visit `http://localhost:3000`
2. Click "Track Bus Now"
3. Select a route from the dropdown
4. View live bus locations on the map
5. Check ETAs and passenger information

### For Administrators
1. Visit `http://localhost:3000/admin/login`
2. Use demo credentials:
   - **Admin**: username: `admin`, password: `admin123`
   - **Operator**: username: `operator1`, password: `operator123`
3. Access the dashboard to monitor fleet performance

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Admin registration
- `GET /api/auth/profile` - Get admin profile

### Routes
- `GET /api/routes` - Get all routes
- `GET /api/routes/:id` - Get route details
- `POST /api/routes` - Create new route
- `PUT /api/routes/:id` - Update route
- `DELETE /api/routes/:id` - Delete route

### Buses
- `GET /api/buses` - Get all buses
- `GET /api/buses/:id` - Get bus details
- `GET /api/buses/route/:routeId` - Get buses by route
- `POST /api/buses` - Register new bus
- `PUT /api/buses/:id/location` - Update bus location
- `PUT /api/buses/:id/status` - Update bus status

### Analytics
- `GET /api/analytics/dashboard` - Dashboard data
- `GET /api/analytics/buses/performance` - Bus performance
- `GET /api/analytics/routes/analytics` - Route analytics
- `GET /api/analytics/alerts` - System alerts

## 🌐 WebSocket Events

### Client to Server
- `join-route` - Join route-specific updates
- `leave-route` - Leave route room
- `join-admin` - Join admin dashboard
- `bus-location-update` - Send bus location update

### Server to Client
- `busLocationUpdate` - Real-time bus location update
- `busStatusUpdate` - Bus status change notification

## 📊 Sample Data

The application comes with pre-seeded sample data:

### Routes
- **Route R001**: City Center to Railway Station (5 stops)
- **Route R002**: University to Airport (4 stops)
- **Route R003**: Residential to Mall (4 stops)

### Buses
- 7 sample buses across different routes
- Real-time location simulation
- Various statuses (active, offline, maintenance)

### Admin Users
- Super Admin: `admin` / `admin123`
- Operator: `operator1` / `operator123`

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Helmet.js security headers

## 📱 Mobile Optimization

- Responsive design for all screen sizes
- Touch-friendly interface
- Optimized for outdoor visibility
- High contrast mode support
- Minimal data usage

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Deploy to Heroku, Railway, or AWS
4. Update CORS settings for production domain

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to Netlify, Vercel, or AWS S3
3. Configure environment variables
4. Update API URLs for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏆 Hackathon Information

**Event**: Smart India Hackathon 2024
**Problem Statement**: SIH25013 - Real-Time Public Transport Tracking for Small Cities
**Organization**: Government of Punjab, Transportation & Logistics
**Category**: Software

## 📞 Support

For support or questions:
- Email: contact@smarttransport.com
- Phone: +91-1234567890

## 🙏 Acknowledgments

- Smart India Hackathon organizers
- Government of Punjab
- Open source community
- Google Maps API
- React and Node.js communities
