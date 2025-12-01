/**
 * Natural Language Interface Component
 * 
 * Input field and response display for speaking to the Logos
 */

import { speakToLogos, LogosResponse } from '../core/logos-bindings';

export class NLInterface extends HTMLElement {
  private inputElement: HTMLInputElement | null = null;
  private submitButton: HTMLButtonElement | null = null;
  private responseElement: HTMLElement | null = null;
  private onResponseCallback?: (response: LogosResponse) => void;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  private render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        .nl-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
        .input-group {
          display: flex;
          gap: 0.5rem;
        }
        input {
          flex: 1;
          padding: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 4px;
          background: rgba(0, 0, 0, 0.3);
          color: white;
          font-size: 1rem;
        }
        input:focus {
          outline: none;
          border-color: #4ecdc4;
        }
        input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        button {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 4px;
          background: #4ecdc4;
          color: white;
          font-weight: bold;
          cursor: pointer;
          transition: background 0.2s;
        }
        button:hover {
          background: #45b7d1;
        }
        button:disabled {
          background: #666;
          cursor: not-allowed;
        }
        .response {
          padding: 1rem;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 4px;
          color: white;
          font-family: monospace;
          white-space: pre-wrap;
          min-height: 3rem;
          max-height: 20rem;
          overflow-y: auto;
        }
        .response.empty {
          color: rgba(255, 255, 255, 0.5);
          font-style: italic;
        }
      </style>
      
      <div class="nl-container">
        <div class="input-group">
          <input 
            type="text" 
            id="nl-input" 
            placeholder="Speak to the Logos..."
            aria-label="Natural language command input"
          >
          <button id="nl-submit">Execute</button>
        </div>
        <div class="response empty" id="response">
          Response will appear here...
        </div>
      </div>
    `;

    if (!this.shadowRoot) return;
    this.inputElement = this.shadowRoot.getElementById('nl-input') as HTMLInputElement;
    this.submitButton = this.shadowRoot.getElementById('nl-submit') as HTMLButtonElement;
    this.responseElement = this.shadowRoot.getElementById('response');
  }

  private setupEventListeners() {
    if (!this.inputElement || !this.submitButton) return;

    const handleSubmit = async () => {
      const input = this.inputElement!.value.trim();
      if (!input) return;

      this.submitButton!.disabled = true;
      this.setResponse('Processing...', false);

      try {
        const response = await speakToLogos(input);
        this.displayResponse(response);
        
        if (this.onResponseCallback) {
          this.onResponseCallback(response);
        }
      } catch (error) {
        this.setResponse(`Error: ${error}`, false);
        console.error('Error speaking to Logos:', error);
      } finally {
        this.submitButton!.disabled = false;
        this.inputElement!.value = '';
      }
    };

    this.submitButton.addEventListener('click', handleSubmit);
    this.inputElement.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleSubmit();
      }
    });
  }

  private setResponse(text: string, isEmpty: boolean) {
    if (!this.responseElement) return;
    this.responseElement.textContent = text;
    this.responseElement.classList.toggle('empty', isEmpty);
  }

  private displayResponse(response: LogosResponse) {
    if (!this.responseElement) return;

    let displayText = '';
    
    if (typeof response.output === 'string') {
      try {
        const parsed = JSON.parse(response.output);
        displayText = JSON.stringify(parsed, null, 2);
      } catch {
        displayText = response.output;
      }
    } else {
      displayText = JSON.stringify(response.output, null, 2);
    }

    if (response.regime) {
      displayText = `Regime: ${response.regime}\n\n${displayText}`;
    }

    this.setResponse(displayText, false);
    
    // Also dispatch custom event for fallback
    this.dispatchEvent(new CustomEvent('logos-response', { detail: response }));
  }

  /**
   * Set callback for when response is received
   */
  public onResponse(callback: (response: LogosResponse) => void) {
    this.onResponseCallback = callback;
  }
}

// Register custom element
if (!customElements.get('nl-interface')) {
  customElements.define('nl-interface', NLInterface);
}

