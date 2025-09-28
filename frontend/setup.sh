#!/bin/bash

echo "🚀 Setting up IntegraRWA Frontend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
    echo ""
    echo "🎉 Setup complete! Run the following commands:"
    echo "   npm run dev    # Start development server"
    echo "   npm run build  # Build for production"
    echo ""
    echo "🌐 The app will be available at: http://localhost:3000"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi
