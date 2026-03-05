#!/bin/bash
# Run signaling server locally without Docker
# Useful when Docker Hub is unavailable

set -e

echo "🚀 Starting Signaling Server (Local Mode)..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start server
echo "✅ Starting server on port 8080..."
node signaling-server.js



