@echo off
echo 🚀 Setting up IntegraRWA Frontend...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ first.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

echo 📦 Installing dependencies...
npm install

if %errorlevel% equ 0 (
    echo ✅ Dependencies installed successfully!
    echo.
    echo 🎉 Setup complete! Run the following commands:
    echo    npm run dev    # Start development server
    echo    npm run build  # Build for production
    echo.
    echo 🌐 The app will be available at: http://localhost:3000
) else (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

pause
