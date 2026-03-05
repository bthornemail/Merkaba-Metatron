# Quick Start Guide

## Problem: Docker Hub Timeout

If you're getting Docker Hub timeout errors, use the **local development setup** instead.

## Local Development Setup (No Docker Required)

### Step 1: Start Signaling Server

```bash
cd /home/main/devops/Merkaba-Metatron/docker
./start-local.sh
```

This will:
- Install dependencies if needed
- Start the WebRTC signaling server on port 8080
- Run in the foreground (press Ctrl+C to stop)

### Step 2: Start Portal (in another terminal)

```bash
cd /home/main/devops/Merkaba-Metatron/portal
npm run dev:portal
```

The portal will:
- Start Vite dev server on `http://localhost:3001`
- Automatically connect to signaling server at `ws://localhost:8080`
- Hot-reload on code changes

### Step 3: Open Browser

Visit: `http://localhost:3001`

You should see:
- 3D polyhedra rendering
- Natural language input interface
- Waveform visualizer

## Production Build (When Docker Works)

Once Docker Hub is accessible:

```bash
# Build portal
cd portal
npm run build:portal

# Start Docker services
cd ..
docker-compose -f docker/docker-compose.yml up -d
```

Portal will be at: `http://localhost:3000`

## Troubleshooting

### Signaling Server Won't Start

```bash
# Check if port 8080 is in use
lsof -i :8080

# Kill process if needed
kill -9 <PID>
```

### Portal Can't Connect to Signaling

1. Make sure signaling server is running: `curl http://localhost:8080/health`
2. Check browser console for WebSocket errors
3. Verify `VITE_SIGNALING_URL` in `.env` if you set a custom URL

### Node.js Not Found

```bash
# Install Node.js via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

## Architecture

```
┌─────────────┐
│   Browser   │ ← http://localhost:3001 (Vite dev)
│  (Portal)   │
└──────┬──────┘
       │
       │ WebSocket
       │ ws://localhost:8080
       │
┌──────▼──────┐
│  Signaling  │ ← Node.js (local)
│   Server    │
└─────────────┘
```

## Next Steps

- Try natural language commands: "create a cube", "truncate dodecahedron"
- Open multiple browser tabs to test multi-agent federation
- Check browser console for Logos responses



