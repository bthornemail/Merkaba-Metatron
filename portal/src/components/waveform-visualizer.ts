/**
 * Real-time Waveform Visualizer
 * 
 * Visualizes quantum states and regime transitions
 */

import { Ket } from '../core/quantum';
import { RegimeType } from '../core/universal-constants';

export class WaveformVisualizer extends HTMLElement {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationId: number | null = null;
  private currentKet: Ket | null = null;
  private history: Array<{ ket: Ket; regime: RegimeType; time: number }> = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupCanvas();
    this.startAnimation();
  }

  disconnectedCallback() {
    this.stopAnimation();
  }

  private render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 300px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 8px;
          padding: 1rem;
        }
        canvas {
          width: 100%;
          height: 100%;
          display: block;
        }
        .controls {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        button {
          padding: 0.25rem 0.5rem;
          background: #4ecdc4;
          border: none;
          border-radius: 4px;
          color: white;
          cursor: pointer;
          font-size: 0.8rem;
        }
        button:hover {
          background: #45b7d1;
        }
      </style>
      
      <div class="controls">
        <button id="clear-btn">Clear</button>
        <button id="pause-btn">Pause</button>
      </div>
      <canvas id="waveform-canvas"></canvas>
    `;

    const clearBtn = this.shadowRoot.getElementById('clear-btn');
    const pauseBtn = this.shadowRoot.getElementById('pause-btn');
    
    clearBtn?.addEventListener('click', () => this.clear());
    pauseBtn?.addEventListener('click', () => this.togglePause());
  }

  private setupCanvas() {
    if (!this.shadowRoot) return;
    this.canvas = this.shadowRoot.getElementById('waveform-canvas') as HTMLCanvasElement;
    if (!this.canvas) return;

    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
    this.ctx = this.canvas.getContext('2d');
  }

  /**
   * Update with new quantum state
   */
  public updateWaveform(ket: Ket, regime: RegimeType) {
    this.currentKet = ket;
    this.history.push({
      ket,
      regime,
      time: Date.now()
    });
    
    // Keep only last 1000 points
    if (this.history.length > 1000) {
      this.history.shift();
    }
  }

  private startAnimation() {
    const animate = () => {
      this.draw();
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }

  private stopAnimation() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private isPaused = false;

  private togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.stopAnimation();
    } else {
      this.startAnimation();
    }
  }

  private clear() {
    this.history = [];
    this.currentKet = null;
  }

  private draw() {
    if (!this.ctx || !this.canvas) return;

    const width = this.canvas.width;
    const height = this.canvas.height;

    // Clear canvas
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, 0, width, height);

    if (this.history.length === 0) return;

    // Draw amplitude waveforms for each of the 8 basis states
    const colors = [
      '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24',
      '#6c5ce7', '#a29bfe', '#fd79a8', '#ffffff'
    ];

    const timeWindow = 5000; // 5 seconds
    const now = Date.now();
    const startTime = now - timeWindow;

    // Draw grid
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const y = (height / 8) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }

    // Draw waveforms for each basis state
    for (let basis = 0; basis < 8; basis++) {
      this.ctx.strokeStyle = colors[basis];
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();

      let firstPoint = true;
      for (let i = 0; i < this.history.length; i++) {
        const entry = this.history[i];
        if (entry.time < startTime) continue;

        const amplitude = entry.ket.getAmplitude(basis);
        const magnitude = Math.sqrt(amplitude.re * amplitude.re + amplitude.im * amplitude.im);
        
        const x = ((entry.time - startTime) / timeWindow) * width;
        const y = (height / 8) * (basis + 0.5) - (magnitude * (height / 16));

        if (firstPoint) {
          this.ctx.moveTo(x, y);
          firstPoint = false;
        } else {
          this.ctx.lineTo(x, y);
        }
      }

      this.ctx.stroke();
    }

    // Draw regime indicator
    if (this.history.length > 0) {
      const latest = this.history[this.history.length - 1];
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      this.ctx.font = '12px monospace';
      this.ctx.fillText(`Regime: ${latest.regime}`, 10, 20);
      
      // Draw probability distribution
      const probs = latest.ket.toProbabilityArray();
      for (let i = 0; i < 8; i++) {
        const barWidth = (width / 8) * probs[i];
        const x = (width / 8) * i;
        const y = height - 30;
        this.ctx.fillStyle = colors[i];
        this.ctx.fillRect(x, y, barWidth, 20);
      }
    }
  }
}

// Register custom element
if (!customElements.get('waveform-visualizer')) {
  customElements.define('waveform-visualizer', WaveformVisualizer);
}

