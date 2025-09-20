# Smart Transport Tracker Startup Script
Write-Host "Starting Smart Transport Tracker..." -ForegroundColor Green
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Yellow
} catch {
    Write-Host "Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
Write-Host "Installing root dependencies..."
npm install

Write-Host "Installing server dependencies..."
Set-Location server
npm install

Write-Host "Installing client dependencies..."
Set-Location ../client
npm install

# Go back to root
Set-Location ..

Write-Host ""
Write-Host "Dependencies installed successfully!" -ForegroundColor Green
Write-Host ""

# Start the application
Write-Host "Starting the application..." -ForegroundColor Yellow
Write-Host "Backend will run on: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Frontend will run on: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

npm start
