/**
 * Integration Tests for NL → Logos → 3D Pipeline
 */

import { describe, it, expect } from '@jest/globals';
import { speakToLogos, hearFromLogos, initialize2AFA } from '../src/core/logos-bindings';

describe('Logos Integration', () => {
  beforeAll(async () => {
    await initialize2AFA();
  });

  it('should process natural language input', async () => {
    const response = await speakToLogos('create a cube');
    expect(response).toBeDefined();
    expect(response.state).toBeDefined();
  });

  it('should return current state', async () => {
    const state = await hearFromLogos();
    expect(state).toBeDefined();
    expect(state.currentState).toBeDefined();
    expect(state.waveform).toHaveLength(8);
  });

  it('should handle golden snub dodecahedron command', async () => {
    const response = await speakToLogos('create a golden snubbed dodecahedron');
    expect(response).toBeDefined();
    // Should recognize dodecahedron
    expect(response.state).toBeDefined();
  });

  it('should infer regime from state', async () => {
    const state = await hearFromLogos();
    if (state.regime) {
      expect(['relativistic', 'quantum', 'gravitational', 'self-similar', 
             'circular', 'exponential', 'electromagnetic']).toContain(state.regime);
    }
  });
});



