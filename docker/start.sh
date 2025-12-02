#!/bin/bash
# Quick start script for Logos Metaverse Docker services

set -e

echo "🚀 Starting Logos Metaverse Docker Services..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose not found. Using 'docker compose' instead..."
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

# Build portal first (requires npm build)
echo "📦 Building portal..."
cd portal
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi
npm run build:portal
cd ..

# Build and start services
echo "🐳 Building Docker images..."
cd ..

# Try local Dockerfile first (doesn't require Docker Hub)
if docker build -f docker/Dockerfile.signaling.local -t logos-signaling:local . 2>/dev/null; then
  echo "✅ Using local Dockerfile (Alpine-based)"
  COMPOSE_FILE="docker/docker-compose.local.yml"
else
  echo "⚠️  Local build failed, trying standard Dockerfile..."
  COMPOSE_FILE="docker/docker-compose.yml"
fi

$COMPOSE_CMD -f "$COMPOSE_FILE" build

echo "🚀 Starting services..."
$COMPOSE_CMD -f "$COMPOSE_FILE" up -d

echo ""
echo "✅ Services started!"
echo ""
echo "📍 Portal:      http://localhost:3000"
echo "📍 Signaling:   ws://localhost:8080"
echo "📍 Health:       http://localhost:8080/health"
echo ""
echo "View logs: $COMPOSE_CMD -f docker/docker-compose.yml logs -f"
echo "Stop:      $COMPOSE_CMD -f docker/docker-compose.yml down"

