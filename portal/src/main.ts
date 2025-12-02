/**
 * Main Application Entry Point
 * 
 * Initializes Logos WASM, 2AFA, renderer, NL interface, and service worker
 */

import { initialize2AFA, hearFromLogos, LogosResponse } from './core/logos-bindings';
// Import components to register custom elements
import './components/logos-viewer';
import './components/nl-interface';
import './components/waveform-visualizer';
import { WaveformVisualizer } from './components/waveform-visualizer';
import './components/peer-network';
import { Ket, ketFromArray } from './core/quantum';
import { measureRegime } from './core/universal-constants';
import { MetaversePeer } from './network/webrtc-peer';
import { createIdentity, getStoredIdentity, storeIdentity } from './crypto/webauthn';

class LogosMetaverse {
  private viewer: any = null;
  private nlInterface: any = null;
  private peer: MetaversePeer | null = null;
  private identity: any = null;
  private initialized = false;

  private async waitForCustomElements(): Promise<void> {
    // Wait for elements to be in the DOM and their connectedCallback to run
    await new Promise<void>((resolve) => {
      const checkElements = () => {
        const viewer = document.getElementById('main-viewer');
        const nlInterface = document.getElementById('nl-interface');
        if (viewer && nlInterface && viewer.shadowRoot && nlInterface.shadowRoot) {
          resolve();
        } else {
          setTimeout(checkElements, 50);
        }
      };
      // Start checking after a short delay to let imports complete
      setTimeout(checkElements, 100);
      // Timeout after 3 seconds
      setTimeout(() => resolve(), 3000);
    });
  }

  async initialize() {
    if (this.initialized) {
      console.warn('Already initialized');
      return;
    }

    try {
      console.log('Initializing Logos Metaverse...');

      // 1. Initialize Logos core (WASM or TypeScript fallback)
      await initialize2AFA();
      console.log('✓ Logos core initialized');

      // 2. Wait for custom elements to be defined and ready
      if (typeof this.waitForCustomElements === 'function') {
        await this.waitForCustomElements();
      } else {
        // Fallback: just wait a bit
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // 3. Get viewer and NL interface elements
      this.viewer = document.getElementById('main-viewer');
      this.nlInterface = document.getElementById('nl-interface');

      if (!this.viewer || !this.nlInterface) {
        throw new Error('Required elements not found');
      }

      // 4. Set up NL interface callback (wait for component to fully initialize)
      let attempts = 0;
      while (attempts < 20 && typeof (this.nlInterface as any).onResponse !== 'function') {
        await new Promise(resolve => setTimeout(resolve, 50));
        attempts++;
      }
      
      if (typeof (this.nlInterface as any).onResponse === 'function') {
        (this.nlInterface as any).onResponse((response: LogosResponse) => {
          this.handleLogosResponse(response);
        });
      } else {
        console.warn('NLInterface.onResponse not available, using event listener fallback');
        // Fallback: listen for custom events
        this.nlInterface.addEventListener('logos-response', ((e: CustomEvent) => {
          this.handleLogosResponse(e.detail);
        }) as EventListener);
      }

      // 4. Initialize identity (WebAuthn)
      await this.initializeIdentity();

      // 5. Initialize peer networking (WebRTC)
      await this.initializeNetworking();
      
      // Start periodic network stats update
      setInterval(() => {
        this.updatePeerNetworkDisplay();
      }, 2000);

      // 6. Start listening to Logos state
      this.startListening();

      // 7. Register service worker (if available and not in dev mode)
      if ('serviceWorker' in navigator && import.meta.env.PROD) {
        try {
          await navigator.serviceWorker.register('/service-worker.js');
          console.log('✓ Service worker registered');
        } catch (error) {
          console.warn('Service worker registration failed:', error);
        }
      } else if ('serviceWorker' in navigator) {
        // Unregister service worker in dev mode
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          for (const registration of registrations) {
            await registration.unregister();
          }
        } catch (error) {
          // Ignore errors
        }
      }

      this.initialized = true;
      console.log('✓ Logos Metaverse initialized');
    } catch (error) {
      console.error('Failed to initialize Logos Metaverse:', error);
      this.showError('Failed to initialize. Please refresh the page.');
    }
  }

  private updatePeerNetworkDisplay(): void {
    const peerNetworkEl = document.querySelector('peer-network') as any;
    if (peerNetworkEl && this.peer) {
      const stats = this.peer.getNetworkStats();
      peerNetworkEl.updateStats(stats);
      
      const remoteStates = this.peer.getRemoteStates();
      peerNetworkEl.updatePeerStates(remoteStates);
    }
  }

  private async handleLogosResponse(response: LogosResponse) {
    // Update 3D scene
    if (this.viewer) {
      this.viewer.updateSceneFromLogos(response);
    }

    // Update status display
    this.updateStatusDisplay(response);
    
    // Update waveform visualizer
    const visualizer = document.getElementById('waveform-visualizer') as WaveformVisualizer;
    if (visualizer && response.output) {
      try {
        const output = typeof response.output === 'string' 
          ? JSON.parse(response.output) 
          : response.output;
        
        if (output.waveform) {
          const ket = ketFromArray(output.waveform);
          const regime = response.regime || measureRegime(ket);
          visualizer.updateWaveform(ket, regime);
        }
      } catch (error) {
        console.warn('Failed to update waveform visualizer:', error);
      }
    }

    // Broadcast state to peers
    if (this.peer && response.state) {
      try {
        const output = typeof response.output === 'string' 
          ? JSON.parse(response.output) 
          : response.output;
        
        // Extract Fano point and octonion from response
        const fanoPoint = output.fanoPoint || 'e0';
        const octonion = output.octonion || { a0: 1, a1: 0, a2: 0, a3: 0, a4: 0, a5: 0, a6: 0, a7: 0 };
        
        this.peer.updateLocalState(response.state, fanoPoint, octonion);
      } catch (error) {
        console.warn('Failed to broadcast state:', error);
      }
    }

    // Save state (would use IndexedDB here)
    // await this.saveState(response);
  }

  private updateStatusDisplay(response: LogosResponse) {
    const stateElement = document.getElementById('current-state');
    const regimeElement = document.getElementById('current-regime');

    if (stateElement) {
      stateElement.textContent = response.state || 'unknown';
    }

    if (regimeElement) {
      regimeElement.textContent = response.regime || '-';
    }
  }

  private async startListening() {
    // Periodically check Logos state
    setInterval(async () => {
      try {
        const state = await hearFromLogos();
        this.updateStatusDisplay({
          state: state.currentState,
          output: '',
          regime: state.regime
        });
      } catch (error) {
        console.error('Error listening to Logos:', error);
      }
    }, 2000); // Every 2 seconds
  }

  private async initializeIdentity(): Promise<void> {
    try {
      // Try to get stored identity
      this.identity = await getStoredIdentity();
      
      if (!this.identity) {
        // Create new identity
        const username = prompt('Enter your username for the Logos Metaverse:') || 'anonymous';
        this.identity = await createIdentity(username);
        storeIdentity(this.identity);
        console.log('✓ Identity created:', {
          bip32Path: this.identity.bip32Path,
          e8Point: this.identity.e8Point
        });
      } else {
        console.log('✓ Identity loaded:', {
          bip32Path: this.identity.bip32Path,
          e8Point: this.identity.e8Point
        });
      }
    } catch (error) {
      console.warn('Identity initialization failed:', error);
      // Continue without identity
    }
  }

  private async initializeNetworking(): Promise<void> {
    try {
      if (!this.identity) {
        console.warn('No identity, skipping networking');
        return;
      }

      // Create peer with identity-based peer ID
      const peerId = this.identity.credentialId.slice(0, 16);
      this.peer = new MetaversePeer(peerId);

      // Set up state update callback
      this.peer.onStateUpdateCallback((state) => {
        console.log('Peer state updated:', state);
        // Update viewer if needed
        if (this.viewer && state.currentPolyhedron) {
          this.viewer.updateSceneFromLogos({
            state: state.currentPolyhedron,
            output: '',
            regime: undefined
          });
        }
      });

      // Connect to signaling server
      const signalingUrl = import.meta.env.VITE_SIGNALING_URL || 
                          (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + 
                          window.location.hostname + ':8080';
      
      try {
        await this.peer.connectToSignaling(signalingUrl);
        console.log('✓ Connected to signaling server');
      } catch (error) {
        console.warn('Could not connect to signaling server:', error);
        console.warn('Peer networking will work in local mode only');
      }
    } catch (error) {
      console.warn('Networking initialization failed:', error);
    }
  }

  private showError(message: string) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #ff6b6b;
      color: white;
      padding: 1rem 2rem;
      border-radius: 8px;
      z-index: 10000;
      font-weight: bold;
    `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', async () => {
  const metaverse = new LogosMetaverse();
  await metaverse.initialize();
});

