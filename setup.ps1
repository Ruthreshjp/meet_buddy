# AI Meeting Notes & Action Item Generator - Setup Script
# Run this script from the Meethub root directory

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "AI Meeting Notes Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js $nodeVersion installed" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install Backend Dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Backend installation failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Backend dependencies installed" -ForegroundColor Green

# Check for .env file
if (-not (Test-Path ".env")) {
    Write-Host ""
    Write-Host "Setting up environment variables..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✓ Created .env file" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Edit backend/.env and add your Google Gemini API key!" -ForegroundColor Red
    Write-Host "Get your API key from: https://aistudio.google.com/app/apikey" -ForegroundColor Yellow
}

Set-Location ..
Write-Host ""

# Install Frontend Dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Frontend installation failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green

Set-Location ..
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Setup Complete! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Add your Google Gemini API key to backend/.env" -ForegroundColor White
Write-Host "2. Run: cd backend && npm run dev" -ForegroundColor White
Write-Host "3. In a new terminal, run: cd frontend && npm start" -ForegroundColor White
Write-Host ""
Write-Host "The app will open at http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
