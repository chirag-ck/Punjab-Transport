# Troubleshooting Guide

## Common Issues and Solutions

### 1. PowerShell Execution Policy Error

**Error**: `npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled on this system`

**Solution**: Run PowerShell as Administrator and execute:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 2. MongoDB Connection Error

**Error**: `MongoDB connection error` or `MongooseError: connect ECONNREFUSED`

**Solutions**:
- **Option A**: Install MongoDB locally
  - Download from https://www.mongodb.com/try/download/community
  - Install and start MongoDB service
  - Default connection: `mongodb://localhost:27017`

- **Option B**: Use MongoDB Atlas (Cloud)
  - Create account at https://www.mongodb.com/cloud/atlas
  - Create a cluster and get connection string
  - Update `server/.env` with your Atlas connection string

### 3. Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solutions**:
- Kill the process using port 5000:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID_NUMBER> /F
  
  # Or change port in server/.env
  PORT=5001
  ```

### 4. Google Maps API Key Issues

**Error**: Maps not loading or API key errors

**Solutions**:
- Get a Google Maps API key:
  1. Go to https://console.cloud.google.com/
  2. Create a new project or select existing
  3. Enable Maps JavaScript API
  4. Create credentials (API Key)
  5. Restrict the key to your domain (optional but recommended)

- Update `client/.env`:
  ```
  REACT_APP_GOOGLE_MAPS_API_KEY=your-actual-api-key-here
  ```

### 5. Node.js Version Issues

**Error**: `This version of Node.js is not supported`

**Solution**: Install Node.js 14 or higher:
- Download from https://nodejs.org/
- Or use nvm (Node Version Manager)

### 6. Dependencies Installation Issues

**Error**: `npm install` fails

**Solutions**:
- Clear npm cache:
  ```bash
  npm cache clean --force
  ```
- Delete node_modules and package-lock.json:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- Use yarn instead:
  ```bash
  yarn install
  ```

### 7. CORS Issues

**Error**: `Access to fetch at 'http://localhost:5000' from origin 'http://localhost:3000' has been blocked by CORS policy`

**Solution**: The server is already configured for CORS. If issues persist:
- Check that both frontend and backend are running
- Verify the URLs in client/.env match your setup

### 8. WebSocket Connection Issues

**Error**: WebSocket connection fails

**Solutions**:
- Check that the server is running on port 5000
- Verify REACT_APP_SERVER_URL in client/.env
- Check browser console for specific error messages

### 9. Build Issues

**Error**: `npm run build` fails

**Solutions**:
- Check for TypeScript errors in the console
- Ensure all dependencies are installed
- Try deleting build folder and rebuilding

### 10. Database Seeding Issues

**Error**: Sample data not loading

**Solutions**:
- Ensure MongoDB is running
- Check connection string in server/.env
- Run seed script manually:
  ```bash
  cd server
  npm run seed
  ```

## Quick Fix Commands

### Reset Everything
```bash
# Delete all node_modules
rm -rf node_modules server/node_modules client/node_modules

# Delete lock files
rm -f package-lock.json server/package-lock.json client/package-lock.json

# Reinstall everything
npm install
cd server && npm install
cd ../client && npm install
cd ..

# Start fresh
npm start
```

### Check System Status
```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check if ports are in use
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# Check MongoDB status (if installed locally)
mongod --version
```

## Environment Variables Checklist

### Server (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/transport-tracker
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
```

### Client (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SERVER_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Getting Help

If you're still experiencing issues:

1. Check the console logs in both terminal and browser
2. Verify all environment variables are set correctly
3. Ensure all services (MongoDB, Node.js) are running
4. Try the reset commands above
5. Check this troubleshooting guide for your specific error

## Demo Credentials

- **Admin**: username: `admin`, password: `admin123`
- **Operator**: username: `operator1`, password: `operator123`
