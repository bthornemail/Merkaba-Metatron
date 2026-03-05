/**
 * WebRTC Signaling Server
 * 
 * WebSocket server for peer discovery and signaling
 * Used by the Logos Metaverse for multi-agent federation
 */

const WebSocket = require('ws');
const http = require('http');

const PORT = process.env.PORT || 8080;
const server = http.createServer();
const wss = new WebSocket.Server({ server });

// Store connected peers
const peers = new Map();

// Handle WebSocket connections
wss.on('connection', (ws, req) => {
  let peerId = null;
  
  console.log('New WebSocket connection');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      switch (data.type) {
        case 'join':
          // Register peer
          peerId = data.peerId;
          peers.set(peerId, ws);
          console.log(`Peer ${peerId} joined`);
          
          // Send list of other peers
          const otherPeers = Array.from(peers.keys()).filter(id => id !== peerId);
          ws.send(JSON.stringify({
            type: 'peer-list',
            peers: otherPeers
          }));
          
          // Notify other peers
          broadcast({
            type: 'peer-list',
            peers: Array.from(peers.keys())
          }, peerId);
          break;
          
        case 'offer':
        case 'answer':
        case 'ice':
          // Forward signaling messages
          if (data.to && peers.has(data.to)) {
            peers.get(data.to).send(JSON.stringify({
              ...data,
              from: peerId
            }));
          }
          break;
          
        case 'state':
          // Broadcast state to all peers
          broadcast({
            type: 'state',
            state: data.state,
            from: peerId
          }, peerId);
          break;
          
        default:
          console.warn('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });
  
  ws.on('close', () => {
    if (peerId) {
      console.log(`Peer ${peerId} disconnected`);
      peers.delete(peerId);
      
      // Notify remaining peers
      broadcast({
        type: 'peer-list',
        peers: Array.from(peers.keys())
      });
    }
  });
  
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Broadcast message to all peers except sender
function broadcast(message, excludePeerId = null) {
  const messageStr = JSON.stringify(message);
  for (const [id, ws] of peers.entries()) {
    if (id !== excludePeerId && ws.readyState === WebSocket.OPEN) {
      ws.send(messageStr);
    }
  }
}

// Health check endpoint
server.on('request', (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      peers: peers.size,
      timestamp: Date.now()
    }));
    return;
  }
  
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Logos Metaverse Signaling Server\n');
    return;
  }
  
  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Signaling server listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  wss.close(() => {
    server.close(() => {
      process.exit(0);
    });
  });
});



