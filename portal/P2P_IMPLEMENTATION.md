# P2P Implementation for Logos Metaverse

## Overview

The Logos Metaverse now includes a complete peer-to-peer (P2P) networking system using WebRTC for multi-agent federation. Peers connect directly to each other, share state, and reach consensus using Fano plane geometry.

## Architecture

### Components

1. **Signaling Server** (`docker/signaling-server.js`)
   - WebSocket server for peer discovery
   - Routes WebRTC signaling messages (offers, answers, ICE candidates)
   - Tracks connected peers
   - Runs on port 8080

2. **MetaversePeer** (`portal/src/network/webrtc-peer.ts`)
   - Manages WebRTC peer connections
   - Handles data channels for state synchronization
   - Implements Fano plane-based consensus
   - Supports multi-peer mesh networking

3. **Peer Network Visualizer** (`portal/src/components/peer-network.ts`)
   - Web Component displaying network topology
   - Shows connected peers, data channels, and remote states
   - Real-time updates

## Features

### 1. Mesh Networking

- **Automatic Peer Discovery**: When a peer joins, it receives a list of all other peers
- **Full Mesh Topology**: Each peer connects directly to all other peers
- **Automatic Reconnection**: Peers automatically reconnect if connection drops

### 2. Fano Plane Consensus

The system uses the Fano plane (7 points, 7 lines) to compute consensus:

- **Pairwise Consensus**: When two peers disagree, their Fano points are multiplied to find a consensus point
- **Multi-Peer Consensus**: Uses Weyl group median to find the "center" of all peer states
- **Universal Alternation (∀)**: All peers must agree for consensus to be reached

### 3. State Synchronization

- **Real-time Updates**: State changes are broadcast to all connected peers
- **Conflict Resolution**: Conflicts are resolved using Fano plane multiplication
- **Octonion Averaging**: When all peers agree, their octonion states are averaged

### 4. Connection Quality

- **Connection State Monitoring**: Tracks connection state (connected, disconnected, failed)
- **Automatic Cleanup**: Removes disconnected peers from state tracking
- **Periodic Consensus**: Computes consensus every second from all remote states

## Usage

### Starting the Signaling Server

```bash
# Local development (no Docker)
cd docker
npm install
node signaling-server.js

# Or use the convenience script
./start-local.sh
```

### Connecting Peers

Peers automatically connect when:
1. They join the signaling server
2. They receive a peer list
3. They establish WebRTC connections with each peer

### State Updates

When a peer's state changes (e.g., user creates a polyhedron):
1. Local state is updated
2. State is broadcast to all connected peers via data channels
3. Remote peers compute consensus
4. If consensus differs, local state is updated

## Consensus Algorithm

### Pairwise Consensus

```typescript
// Two peers with different states
local: { fanoPoint: 'e1', polyhedron: 'tetrahedron' }
remote: { fanoPoint: 'e2', polyhedron: 'cube' }

// Compute consensus
consensusFano = fanoMultiply('e1', 'e2')  // = 'e4'
consensusPoly = fanoPointToPolyhedron('e4')  // = 'dodecahedron'
```

### Multi-Peer Consensus (Weyl Group Median)

1. Collect all peer states (including local)
2. If all agree on polyhedron → average their octonions
3. If not all agree → compute geometric median in octonion space
4. Map median octonion to closest Fano point
5. Use that Fano point to determine consensus polyhedron

## Network Visualization

The `peer-network` component displays:
- **Connected Peers**: Number of active WebRTC connections
- **Data Channels**: Number of open data channels
- **Remote States**: Number of tracked remote peer states
- **Peer List**: Shows each peer's ID, current polyhedron, and Fano point

## Configuration

### Environment Variables

- `VITE_SIGNALING_URL`: Custom signaling server URL (default: `ws://localhost:8080`)

### ICE Servers

Default STUN servers:
- `stun:stun.l.google.com:19302`
- `stun:stun1.l.google.com:19302`

For production, add TURN servers for NAT traversal.

## Testing

### Local Testing

1. Start signaling server:
   ```bash
   cd docker && ./start-local.sh
   ```

2. Open multiple browser tabs/windows to `http://localhost:3001`

3. Each tab will:
   - Connect to signaling server
   - Discover other peers
   - Establish WebRTC connections
   - Share state

4. Try creating different polyhedra in different tabs
5. Watch consensus emerge in the peer network visualizer

### Multi-Device Testing

1. Start signaling server on a network-accessible machine
2. Update `VITE_SIGNALING_URL` to point to the server
3. Open portal on multiple devices
4. Peers will connect across the network

## Future Enhancements

- [ ] TURN server support for NAT traversal
- [ ] Encrypted data channels
- [ ] Peer authentication via WebAuthn
- [ ] Mesh topology optimization (reduce connections)
- [ ] Latency-based peer selection
- [ ] State versioning and conflict resolution
- [ ] Peer reputation system
- [ ] Distributed state storage

## Technical Details

### WebRTC Data Channels

- **Channel Name**: `logos-state`
- **Ordered**: `true` (messages arrive in order)
- **Reliable**: Messages are guaranteed to arrive

### Message Format

```typescript
interface PeerState {
  peerId: string;
  currentPolyhedron: string;
  fanoPoint: FanoPoint;
  octonion: Octonion;
  timestamp: number;
}
```

### Consensus Timing

- **Immediate**: When receiving a remote state update
- **Periodic**: Every 1 second, recompute consensus from all states
- **On Change**: When local state changes, broadcast immediately

## Troubleshooting

### Peers Not Connecting

1. Check signaling server is running: `curl http://localhost:8080/health`
2. Check browser console for WebSocket errors
3. Verify firewall allows WebSocket connections
4. Check STUN servers are accessible

### Consensus Not Working

1. Verify Fano plane multiplication is correct
2. Check that all peers have valid octonion states
3. Look for errors in browser console
4. Verify data channels are open

### High Latency

1. Use TURN servers for better NAT traversal
2. Reduce number of peers (mesh scales as O(n²))
3. Optimize state update frequency
4. Use geographic proximity for peer selection



