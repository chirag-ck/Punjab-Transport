const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Route = require('../models/Route');
const Bus = require('../models/Bus');
const Admin = require('../models/Admin');
const punjabRoutes = require('../data/punjabRoutes');

dotenv.config();

// Use Punjab routes data instead of sample routes
const sampleRoutes = punjabRoutes;

const sampleBuses = [
  // Punjab Express buses
  {
    busNumber: 'PB001',
    driverName: 'Gurpreet Singh',
    driverPhone: '+91-9876543210',
    capacity: 50,
    currentLocation: { latitude: 31.6340, longitude: 74.8723, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 25,
    speed: 35,
    direction: 45
  },
  {
    busNumber: 'PB002',
    driverName: 'Harpreet Kaur',
    driverPhone: '+91-9876543211',
    capacity: 45,
    currentLocation: { latitude: 31.3260, longitude: 75.5762, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 30,
    speed: 28,
    direction: 60
  },
  {
    busNumber: 'PB003',
    driverName: 'Jasbir Singh',
    driverPhone: '+91-9876543212',
    capacity: 50,
    currentLocation: { latitude: 30.9010, longitude: 75.8573, lastUpdated: new Date() },
    status: 'active',
    isOnline: false,
    currentPassengers: 0,
    speed: 0,
    direction: 0
  },
  // Local route buses
  {
    busNumber: 'PB004',
    driverName: 'Manpreet Kaur',
    driverPhone: '+91-9876543213',
    capacity: 40,
    currentLocation: { latitude: 30.7333, longitude: 76.7794, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 20,
    speed: 42,
    direction: 30
  },
  {
    busNumber: 'PB005',
    driverName: 'Sukhdev Singh',
    driverPhone: '+91-9876543214',
    capacity: 45,
    currentLocation: { latitude: 30.3398, longitude: 76.3869, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 35,
    speed: 38,
    direction: 15
  },
  {
    busNumber: 'PB006',
    driverName: 'Kiran Kaur',
    driverPhone: '+91-9876543215',
    capacity: 35,
    currentLocation: { latitude: 30.2110, longitude: 74.9455, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 15,
    speed: 25,
    direction: 90
  },
  {
    busNumber: 'PB007',
    driverName: 'Balwinder Singh',
    driverPhone: '+91-9876543216',
    capacity: 40,
    currentLocation: { latitude: 30.8150, longitude: 75.1710, lastUpdated: new Date() },
    status: 'maintenance',
    isOnline: false,
    currentPassengers: 0,
    speed: 0,
    direction: 0
  },
  // Small city buses
  {
    busNumber: 'PB008',
    driverName: 'Gurdeep Kaur',
    driverPhone: '+91-9876543217',
    capacity: 35,
    currentLocation: { latitude: 30.2450, longitude: 75.8440, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 20,
    speed: 25,
    direction: 45
  },
  {
    busNumber: 'PB009',
    driverName: 'Jaswinder Singh',
    driverPhone: '+91-9876543218',
    capacity: 30,
    currentLocation: { latitude: 31.5320, longitude: 75.9170, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 15,
    speed: 22,
    direction: 60
  },
  {
    busNumber: 'PB010',
    driverName: 'Paramjit Kaur',
    driverPhone: '+91-9876543219',
    capacity: 40,
    currentLocation: { latitude: 31.3800, longitude: 75.3800, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 25,
    speed: 28,
    direction: 30
  },
  {
    busNumber: 'PB011',
    driverName: 'Sukhdev Singh',
    driverPhone: '+91-9876543220',
    capacity: 35,
    currentLocation: { latitude: 30.9660, longitude: 76.5330, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 18,
    speed: 24,
    direction: 90
  },
  {
    busNumber: 'PB012',
    driverName: 'Kiran Kaur',
    driverPhone: '+91-9876543221',
    capacity: 30,
    currentLocation: { latitude: 32.0400, longitude: 75.4000, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 12,
    speed: 26,
    direction: 75
  },
  {
    busNumber: 'PB013',
    driverName: 'Ravinder Singh',
    driverPhone: '+91-9876543222',
    capacity: 35,
    currentLocation: { latitude: 30.6700, longitude: 74.7600, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 22,
    speed: 23,
    direction: 120
  },
  {
    busNumber: 'PB014',
    driverName: 'Manpreet Kaur',
    driverPhone: '+91-9876543223',
    capacity: 30,
    currentLocation: { latitude: 29.9900, longitude: 75.4000, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 16,
    speed: 27,
    direction: 45
  },
  {
    busNumber: 'PB015',
    driverName: 'Amarjit Singh',
    driverPhone: '+91-9876543224',
    capacity: 40,
    currentLocation: { latitude: 30.4740, longitude: 74.5160, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 28,
    speed: 25,
    direction: 60
  },
  {
    busNumber: 'PB016',
    driverName: 'Jasbir Kaur',
    driverPhone: '+91-9876543225',
    capacity: 35,
    currentLocation: { latitude: 31.4500, longitude: 74.9200, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 19,
    speed: 24,
    direction: 90
  },
  {
    busNumber: 'PB017',
    driverName: 'Gurpreet Singh',
    driverPhone: '+91-9876543226',
    capacity: 30,
    currentLocation: { latitude: 30.9150, longitude: 74.6100, lastUpdated: new Date() },
    status: 'active',
    isOnline: true,
    currentPassengers: 14,
    speed: 26,
    direction: 135
  }
];

const sampleAdmins = [
  {
    username: 'admin',
    email: 'admin@transport.com',
    password: 'admin123',
    role: 'super_admin'
  },
  {
    username: 'operator1',
    email: 'operator1@transport.com',
    password: 'operator123',
    role: 'operator'
  }
];

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/transport-tracker');
    console.log('Connected to database');

    // Clear existing data
    await Route.deleteMany({});
    await Bus.deleteMany({});
    await Admin.deleteMany({});
    console.log('Cleared existing data');

    // Create routes
    const createdRoutes = await Route.insertMany(sampleRoutes);
    console.log(`Created ${createdRoutes.length} routes`);

    // Create buses and assign to routes
    const busesWithRoutes = sampleBuses.map((bus, index) => {
      let routeId;
      // Distribute buses across all Punjab routes
      if (index < 2) routeId = createdRoutes[0]._id; // PR001 - Amritsar to Chandigarh
      else if (index < 4) routeId = createdRoutes[1]._id; // PR002 - Ludhiana to Patiala
      else if (index < 6) routeId = createdRoutes[2]._id; // PR003 - Bathinda to Ferozepur
      else if (index < 8) routeId = createdRoutes[3]._id; // PR004 - Jalandhar to Pathankot
      else if (index < 10) routeId = createdRoutes[4]._id; // PR005 - Chandigarh to Shimla
      else if (index < 12) routeId = createdRoutes[5]._id; // AMR001 - Amritsar City Circular
      else if (index < 14) routeId = createdRoutes[6]._id; // LUD001 - Ludhiana Industrial
      else if (index < 16) routeId = createdRoutes[7]._id; // JAL001 - Jalandhar Sports City
      else if (index < 18) routeId = createdRoutes[8]._id; // PAT001 - Patiala Royal
      else if (index < 20) routeId = createdRoutes[9]._id; // BAT001 - Bathinda Cotton
      else if (index < 22) routeId = createdRoutes[10]._id; // EXP001 - Punjab Express
      else if (index < 24) routeId = createdRoutes[11]._id; // RUR001 - Village Connect
      else if (index < 26) routeId = createdRoutes[12]._id; // SGR001 - Sangrur City
      else if (index < 28) routeId = createdRoutes[13]._id; // HSP001 - Hoshiarpur City
      else if (index < 30) routeId = createdRoutes[14]._id; // KPT001 - Kapurthala Royal
      else if (index < 32) routeId = createdRoutes[15]._id; // RPN001 - Rupnagar City
      else if (index < 34) routeId = createdRoutes[16]._id; // GSP001 - Gurdaspur City
      else if (index < 36) routeId = createdRoutes[17]._id; // FDK001 - Faridkot City
      else if (index < 38) routeId = createdRoutes[18]._id; // MNS001 - Mansa City
      else if (index < 40) routeId = createdRoutes[19]._id; // MKT001 - Muktsar City
      else if (index < 42) routeId = createdRoutes[20]._id; // TNT001 - Tarn Taran City
      else if (index < 44) routeId = createdRoutes[21]._id; // FZP001 - Firozpur City
      else if (index < 46) routeId = createdRoutes[22]._id; // IC001 - Sangrur to Patiala
      else if (index < 48) routeId = createdRoutes[23]._id; // IC002 - Hoshiarpur to Jalandhar
      else routeId = createdRoutes[24]._id; // IC003 - Kapurthala to Amritsar
      
      return { ...bus, routeId };
    });

    const createdBuses = await Bus.insertMany(busesWithRoutes);
    console.log(`Created ${createdBuses.length} buses`);

    // Create admin users
    const createdAdmins = await Admin.insertMany(sampleAdmins);
    console.log(`Created ${createdAdmins.length} admin users`);

    console.log('\n✅ Punjab Transport data seeded successfully!');
    console.log('\nAdmin Login Credentials:');
    console.log('Username: admin, Password: admin123');
    console.log('Username: operator1, Password: operator123');
    console.log('\n🚌 Punjab Routes created (25 total):');
    console.log('\n📌 Major Intercity Routes:');
    createdRoutes.filter(r => r.category === 'Intercity').forEach(route => {
      console.log(`  - ${route.routeNumber}: ${route.name}`);
    });
    console.log('\n🏙️ Local City Routes:');
    createdRoutes.filter(r => r.category === 'Local').forEach(route => {
      console.log(`  - ${route.routeNumber}: ${route.name}`);
    });
    console.log('\n🚀 Express Routes:');
    createdRoutes.filter(r => r.category === 'Express').forEach(route => {
      console.log(`  - ${route.routeNumber}: ${route.name}`);
    });
    console.log('\n🌾 Rural Routes:');
    createdRoutes.filter(r => r.category === 'Rural').forEach(route => {
      console.log(`  - ${route.routeNumber}: ${route.name}`);
    });
    console.log('\n🚌 Punjab Buses created (17 total):');
    createdBuses.forEach(bus => {
      console.log(`  - ${bus.busNumber}: ${bus.driverName} (${bus.isOnline ? 'Online' : 'Offline'})`);
    });
    console.log('\n🌍 Multi-language support: English, Hindi, Punjabi');
    console.log('🗺️ Interactive maps with Leaflet/OpenStreetMap');
    console.log('🚌 Comprehensive Punjab bus routes covering all districts');
    console.log('🏘️ Small city routes: Sangrur, Hoshiarpur, Kapurthala, Rupnagar, Gurdaspur, Faridkot, Mansa, Muktsar, Tarn Taran, Firozpur');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  }
};

// Run the seed function
seedData();
