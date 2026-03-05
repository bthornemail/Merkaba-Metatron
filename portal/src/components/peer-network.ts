/**
 * Peer Network Visualization Component
 * 
 * Displays the P2P network topology and connection status
 */

export class PeerNetworkVisualizer extends HTMLElement {
  private stats: {
    connectedPeers: number;
    dataChannels: number;
    remoteStates: number;
  } = {
    connectedPeers: 0,
    dataChannels: 0,
    remoteStates: 0
  };

  private peerStates: Map<string, any> = new Map();

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  updateStats(stats: typeof this.stats) {
    this.stats = stats;
    this.render();
  }

  updatePeerStates(peerStates: Array<{ peerId: string; currentPolyhedron: string; fanoPoint: string }>) {
    this.peerStates.clear();
    for (const state of peerStates) {
      this.peerStates.set(state.peerId, state);
    }
    this.render();
  }

  private render() {
    if (!this.shadowRoot) return;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(10px);
          border-radius: 8px;
          padding: 1rem;
          color: white;
          font-family: monospace;
          font-size: 0.9rem;
        }

        .header {
          font-weight: bold;
          margin-bottom: 0.5rem;
          color: #4CAF50;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .stat-item {
          text-align: center;
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: bold;
          color: #4CAF50;
        }

        .stat-label {
          font-size: 0.8rem;
          color: #aaa;
        }

        .peers-list {
          max-height: 200px;
          overflow-y: auto;
        }

        .peer-item {
          padding: 0.5rem;
          margin: 0.25rem 0;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
          border-left: 3px solid #4CAF50;
        }

        .peer-id {
          font-weight: bold;
          color: #4CAF50;
        }

        .peer-state {
          font-size: 0.8rem;
          color: #aaa;
          margin-top: 0.25rem;
        }

        .empty {
          text-align: center;
          color: #666;
          padding: 1rem;
        }
      </style>

      <div class="header">🌐 Peer Network</div>
      
      <div class="stats">
        <div class="stat-item">
          <div class="stat-value">${this.stats.connectedPeers}</div>
          <div class="stat-label">Peers</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${this.stats.dataChannels}</div>
          <div class="stat-label">Channels</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${this.stats.remoteStates}</div>
          <div class="stat-label">States</div>
        </div>
      </div>

      <div class="peers-list">
        ${this.peerStates.size === 0 
          ? '<div class="empty">No peers connected</div>'
          : Array.from(this.peerStates.entries()).map(([peerId, state]) => `
            <div class="peer-item">
              <div class="peer-id">${peerId.substring(0, 8)}...</div>
              <div class="peer-state">
                ${state.currentPolyhedron} • ${state.fanoPoint}
              </div>
            </div>
          `).join('')
        }
      </div>
    `;
  }
}

customElements.define('peer-network', PeerNetworkVisualizer);



