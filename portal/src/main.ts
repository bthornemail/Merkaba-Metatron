/**
 * Main Application Entry Point
 * 
 * Initializes Logos WASM, 2AFA, renderer, NL interface, and service worker
 */

import { initialize2AFA, hearFromLogos, LogosResponse } from './core/logos-bindings';
// Import components to register custom elements
import './components/logos-viewer';
import './components/nl-interface';

class LogosMetaverse {
  private viewer: any = null;
  private nlInterface: any = null;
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

      // 4. Start listening to Logos state
      this.startListening();

      // 5. Register service worker (if available)
      if ('serviceWorker' in navigator) {
        try {
          await navigator.serviceWorker.register('/service-worker.js');
          console.log('✓ Service worker registered');
        } catch (error) {
          console.warn('Service worker registration failed:', error);
        }
      }

      this.initialized = true;
      console.log('✓ Logos Metaverse initialized');
    } catch (error) {
      console.error('Failed to initialize Logos Metaverse:', error);
      this.showError('Failed to initialize. Please refresh the page.');
    }
  }

  private async handleLogosResponse(response: LogosResponse) {
    // Update 3D scene
    if (this.viewer) {
      this.viewer.updateSceneFromLogos(response);
    }

    // Update status display
    this.updateStatusDisplay(response);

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

