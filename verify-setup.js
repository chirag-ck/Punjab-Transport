const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Smart Transport Tracker Setup...\n');

// Check if required files exist
const requiredFiles = [
  'package.json',
  'server/package.json',
  'client/package.json',
  'server/index.js',
  'client/src/App.js',
  'server/.env',
  'client/.env'
];

console.log('📁 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Check environment variables
console.log('\n🔧 Checking environment variables...');

// Server .env
if (fs.existsSync('server/.env')) {
  const serverEnv = fs.readFileSync('server/.env', 'utf8');
  const lines = serverEnv.split('\n').map(line => line.trim()).filter(line => line);
  
  const requiredServerVars = ['PORT', 'MONGODB_URI', 'JWT_SECRET', 'NODE_ENV'];
  
  requiredServerVars.forEach(varName => {
    const found = lines.some(line => line.startsWith(`${varName}=`));
    if (found) {
      console.log(`✅ Server: ${varName}`);
    } else {
      console.log(`❌ Server: ${varName} - MISSING`);
      allFilesExist = false;
    }
  });
} else {
  console.log('❌ Server .env file not found');
  allFilesExist = false;
}

// Client .env
if (fs.existsSync('client/.env')) {
  const clientEnv = fs.readFileSync('client/.env', 'utf8');
  const lines = clientEnv.split('\n').map(line => line.trim()).filter(line => line);
  
  const requiredClientVars = ['REACT_APP_API_URL', 'REACT_APP_SERVER_URL'];
  
  requiredClientVars.forEach(varName => {
    const found = lines.some(line => line.startsWith(`${varName}=`));
    if (found) {
      console.log(`✅ Client: ${varName}`);
    } else {
      console.log(`❌ Client: ${varName} - MISSING`);
      allFilesExist = false;
    }
  });
  
  // Check for optional Google Maps API key
  const hasGoogleMaps = lines.some(line => line.startsWith('REACT_APP_GOOGLE_MAPS_API_KEY='));
  if (hasGoogleMaps) {
    console.log(`✅ Client: REACT_APP_GOOGLE_MAPS_API_KEY (Optional)`);
  } else {
    console.log(`ℹ️  Client: REACT_APP_GOOGLE_MAPS_API_KEY (Optional - using Leaflet instead)`);
  }
} else {
  console.log('❌ Client .env file not found');
  allFilesExist = false;
}

// Check Node.js version
console.log('\n📦 Checking Node.js...');
try {
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  
  if (majorVersion >= 14) {
    console.log(`✅ Node.js ${nodeVersion} (Compatible)`);
  } else {
    console.log(`⚠️  Node.js ${nodeVersion} (Recommended: v14 or higher)`);
  }
} catch (error) {
  console.log('❌ Node.js not found');
  allFilesExist = false;
}

// Summary
console.log('\n📊 Setup Summary:');
if (allFilesExist) {
  console.log('✅ All required files and configurations are present!');
  console.log('\n🚀 Next steps:');
  console.log('1. Make sure MongoDB is running');
  console.log('2. Run: npm start');
  console.log('3. Open http://localhost:3000');
  console.log('4. For admin access: http://localhost:3000/admin/login');
  console.log('\n🎉 No API keys needed - using free OpenStreetMap!');
} else {
  console.log('❌ Some files or configurations are missing.');
  console.log('Please check the errors above and fix them before running the application.');
}

console.log('\n📚 For more help, see TROUBLESHOOTING.md');