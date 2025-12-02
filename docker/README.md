# Logos Metaverse Docker Server

Docker setup for the Logos Metaverse portal and WebRTC signaling server.

## Services

### 1. Signaling Server (`signaling`)
- WebSocket server for WebRTC peer discovery and signaling
- Port: 8080
- Health check: `http://localhost:8080/health`

### 2. Portal Server (`portal`)
- Nginx server hosting the built portal
- Port: 3000
- Serves the static portal files

## Quick Start

### Option 1: Local Development (Recommended when Docker Hub is unavailable)

**Start signaling server:**
```bash
cd docker
./start-local.sh
```

**In another terminal, start portal:**
```bash
cd portal
npm run dev:portal
```

The portal will be available at `http://localhost:3001` and will connect to the signaling server at `ws://localhost:8080`.

### Option 2: Docker Compose (Requires Docker Hub access)

```bash
# From project root
cd /home/main/devops/Merkaba-Metatron

# Build portal first
cd portal && npm run build:portal && cd ..

# Start services
docker-compose -f docker/docker-compose.yml up -d

# View logs
docker-compose -f docker/docker-compose.yml logs -f

# Stop services
docker-compose -f docker/docker-compose.yml down
```

### Option 3: Manual Local Signaling Server

If you prefer to run the signaling server manually:

```bash
cd docker
npm install
node signaling-server.js
```

### Option 3: Use Local Dockerfile

If `node:20-alpine` is unavailable, use the local Alpine-based Dockerfile:

```bash
# Use local compose file
docker-compose -f docker/docker-compose.local.yml up -d
```

## Troubleshooting

### Docker Hub Timeout

If you get timeout errors pulling `node:20-alpine`:

1. **Use local Dockerfile** (already configured):
   ```bash
   docker-compose -f docker/docker-compose.local.yml up -d
   ```

2. **Run signaling server locally**:
   ```bash
   cd docker
   npm install
   node signaling-server.js
   ```

3. **Pre-pull image manually**:
   ```bash
   docker pull alpine:latest
   docker pull nginx:alpine
   ```

### Network Issues

- Check Docker daemon is running: `docker info`
- Try using IPv4 only: Add to `/etc/docker/daemon.json`:
  ```json
  {
    "ipv6": false
  }
  ```
- Use a Docker registry mirror if available

## Configuration

### Environment Variables

**Signaling Server:**
- `PORT`: Server port (default: 8080)
- `NODE_ENV`: Environment (production/development)

### Ports

- **8080**: Signaling server (WebSocket)
- **3000**: Portal web server (HTTP)

## Development

### Local Development with Docker

```bash
# Start only signaling server (portal runs via Vite)
docker-compose -f docker/docker-compose.yml up signaling

# Portal runs on http://localhost:3001 (Vite dev server)
# Signaling server on http://localhost:8080
```

### Update Portal Code

1. Make changes to portal code
2. Rebuild portal container:
   ```bash
   cd portal && npm run build:portal && cd ..
   docker-compose -f docker/docker-compose.yml build portal
   docker-compose -f docker/docker-compose.yml up -d portal
   ```

## Production Deployment

### Build for Production

```bash
# Build portal first
cd portal
npm run build:portal

# Then build Docker images
cd ..
docker-compose -f docker/docker-compose.yml build

# Start services
docker-compose -f docker/docker-compose.yml up -d
```

## Health Checks

- Signaling: `curl http://localhost:8080/health`
- Portal: `curl http://localhost:3000/health`

## Network Architecture

```
┌─────────────┐
│   Browser   │
│  (Portal)   │
└──────┬──────┘
       │ HTTP (port 3000)
       │
┌──────▼──────┐
│   Portal    │
│   (Nginx)   │
└──────┬──────┘
       │
       │ WebSocket (port 8080)
       │
┌──────▼──────┐
│  Signaling  │
│   Server    │
└─────────────┘
```

## Alternative: Run Without Docker

If Docker is problematic, you can run everything locally:

```bash
# Terminal 1: Signaling server
cd docker
npm install
node signaling-server.js

# Terminal 2: Portal (Vite dev server)
cd portal
npm run dev:portal
```

The portal will connect to `ws://localhost:8080` automatically.
