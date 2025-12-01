/**
 * Logos Viewer Web Component
 * 
 * Main 3D viewer component with shadow DOM
 */

import { SceneManager } from '../rendering/scene-manager';
import { createAllPolyhedra, highlightPolyhedron, updatePolyhedra, PolyhedronName } from '../rendering/polyhedra-renderer';
import { LogosResponse } from '../core/logos-bindings';

export class LogosViewer extends HTMLElement {
  private sceneManager: SceneManager | null = null;
  private polyhedraMeshes: any[] = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.initializeRenderer();
  }

  disconnectedCallback() {
    if (this.sceneManager) {
      this.sceneManager.dispose();
    }
  }

  private render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: relative;
          width: 100%;
          height: 100vh;
        }
        #canvas-container {
          width: 100%;
          height: 100%;
          background: radial-gradient(circle, #1a1a2e, #000);
          position: relative;
        }
        canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .controls {
          position: absolute;
          top: 20px;
          right: 20px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          padding: 1rem;
          border-radius: 8px;
          z-index: 10;
        }
        .status {
          position: absolute;
          bottom: 20px;
          left: 20px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          padding: 1rem;
          border-radius: 8px;
          color: white;
          font-family: monospace;
          z-index: 10;
        }
      </style>
      
      <div id="canvas-container">
        <canvas id="webgl-canvas"></canvas>
      </div>
      
      <div class="controls">
        <slot name="controls"></slot>
      </div>
      
      <div class="status">
        <slot name="status"></slot>
      </div>
    `;
  }

  private async initializeRenderer() {
    if (!this.shadowRoot) return;
    const canvas = this.shadowRoot.getElementById('webgl-canvas') as HTMLCanvasElement;
    if (!canvas) {
      console.error('Canvas not found');
      return;
    }

    // Set canvas size
    canvas.width = canvas.clientWidth || 800;
    canvas.height = canvas.clientHeight || 600;

    try {
      this.sceneManager = new SceneManager(canvas);
      this.render21Solids();
      this.startAnimation();
    } catch (error) {
      console.error('Failed to initialize renderer:', error);
    }
  }

  private render21Solids() {
    if (!this.sceneManager) return;

    this.polyhedraMeshes = createAllPolyhedra(this.sceneManager.scene);
  }

  private startAnimation() {
    if (!this.sceneManager) return;

    this.sceneManager.animate(() => {
      const time = Date.now();
      this.sceneManager!.updateCamera(time);
      updatePolyhedra(this.polyhedraMeshes, time);
    });
  }

  /**
   * Set current polyhedron (highlight it)
   */
  public setCurrentPolyhedron(name: string) {
    highlightPolyhedron(this.polyhedraMeshes, name as PolyhedronName);
  }

  /**
   * Update scene from Logos response
   */
  public updateSceneFromLogos(response: LogosResponse) {
    try {
      const output = typeof response.output === 'string' 
        ? JSON.parse(response.output) 
        : response.output;
      
      if (output.polyhedron) {
        this.setCurrentPolyhedron(output.polyhedron);
      }
    } catch (error) {
      console.error('Failed to update scene from Logos response:', error);
    }
  }
}

// Register custom element
if (!customElements.get('logos-viewer')) {
  customElements.define('logos-viewer', LogosViewer);
}

