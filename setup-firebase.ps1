# Firebase Setup Script for Windows
# This script will help you set up and deploy your site to Firebase

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Firebase Setup for HTML Demo Site" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if a command exists
function Test-Command {
    param($CommandName)
    $command = Get-Command $CommandName -ErrorAction SilentlyContinue
    return $command -ne $null
}

# Check for Node.js
Write-Host "Checking for Node.js..." -ForegroundColor Yellow
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "After installation, restart PowerShell and run this script again." -ForegroundColor Yellow
    Pause
    exit
}

# Check for npm
Write-Host "Checking for npm..." -ForegroundColor Yellow
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "✓ npm is installed: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "✗ npm is not installed" -ForegroundColor Red
    Pause
    exit
}

Write-Host ""

# Check for Firebase CLI
Write-Host "Checking for Firebase CLI..." -ForegroundColor Yellow
if (Test-Command "firebase") {
    $firebaseVersion = firebase --version
    Write-Host "✓ Firebase CLI is installed: $firebaseVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Firebase CLI is not installed" -ForegroundColor Red
    Write-Host "Installing Firebase CLI..." -ForegroundColor Yellow
    
    try {
        npm install -g firebase-tools
        Write-Host "✓ Firebase CLI installed successfully!" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to install Firebase CLI" -ForegroundColor Red
        Write-Host "Try running PowerShell as Administrator" -ForegroundColor Yellow
        Pause
        exit
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Prompt for next steps
Write-Host "What would you like to do?" -ForegroundColor Yellow
Write-Host "1. Login to Firebase" -ForegroundColor White
Write-Host "2. Test locally (firebase serve)" -ForegroundColor White
Write-Host "3. Deploy to Firebase" -ForegroundColor White
Write-Host "4. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-4)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "Opening Firebase login..." -ForegroundColor Yellow
        firebase login
    }
    "2" {
        Write-Host ""
        Write-Host "Starting local server..." -ForegroundColor Yellow
        Write-Host "Your site will be available at: http://localhost:5000" -ForegroundColor Green
        Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
        firebase serve
    }
    "3" {
        Write-Host ""
        Write-Host "Deploying to Firebase..." -ForegroundColor Yellow
        firebase deploy
        Write-Host ""
        Write-Host "Deployment complete!" -ForegroundColor Green
        Write-Host "Your site is now live at:" -ForegroundColor Green
        Write-Host "  https://htcsdemosite.web.app" -ForegroundColor Cyan
        Write-Host "  https://htcsdemosite.firebaseapp.com" -ForegroundColor Cyan
    }
    "4" {
        Write-Host "Goodbye!" -ForegroundColor Green
        exit
    }
    default {
        Write-Host "Invalid choice. Please run the script again." -ForegroundColor Red
    }
}

Write-Host ""
Pause

