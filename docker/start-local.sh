#!/bin/bash
# Start services locally without Docker
# Useful when Docker Hub is unavailable

set -e

echo "🚀 Starting Logos Metaverse Services (Local Mode)..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Start signaling server in background
echo "📡 Starting signaling server..."
cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
    echo "📦 Installing signaling server dependencies..."
    npm install
fi

# Start signaling server in background
node signaling-server.js &
SIGNALING_PID=$!

# Save PID for cleanup
echo $SIGNALING_PID > /tmp/logos-signaling.pid

echo ""
echo "✅ Services started!"
echo ""
echo "📍 Signaling:   ws://localhost:8080"
echo "📍 Health:       http://localhost:8080/health"
echo ""
echo "💡 To start the portal, run in another terminal:"
echo "   cd portal && npm run dev:portal"
echo ""
echo "🛑 To stop signaling server:"
echo "   kill \$(cat /tmp/logos-signaling.pid)"
echo ""

# Wait for user interrupt
trap "kill $SIGNALING_PID 2>/dev/null; rm -f /tmp/logos-signaling.pid; exit" INT TERM
wait $SIGNALING_PID



