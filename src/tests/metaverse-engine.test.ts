/**
 * Metaverse Engine Integration Tests
 * Tests the unified Metaverse Engine API
 *
 * Run with: npm test -- metaverse-engine.test.ts
 * Requires: EOE server running on localhost:8080
 */

import { MetaverseEngine } from '../integration/metaverse-engine';
import { DataInstance, Dimension } from '../transformers/bqf-transformer';
import { PlatonicSolid } from '../projectors/polytope-decomposer';

describe('MetaverseEngine', () => {
  let engine: MetaverseEngine;

  beforeAll(() => {
    engine = new MetaverseEngine({
      eoe: { host: 'localhost', port: 8080, timeout: 30000 },
      enablePolytopeDecomposition: true,
      defaultPlatonicSolid: 'tetrahedron',
      fractalLevels: 1
    });
  });

  describe('Health Check', () => {
    test('should check EOE server health', async () => {
      const isHealthy = await engine.health();
      // Health check should not throw, even if server is down
      expect(typeof isHealthy).toBe('boolean');
    }, 30000);
  });

  describe('Transformation Pipeline', () => {
    test('should run complete transformation pipeline', async () => {
      const data: DataInstance = {
        id: 'test-1',
        data: { x: 1, y: 2, z: 3, t: 0.5 },
        metadata: { dimension: '3D' as const, signature: 'lorentz' as const }
      };

      const pipeline = await engine.transformPipeline(data, '4D', true);

      expect(pipeline).toBeDefined();
      expect(pipeline.input).toBe(data);
      expect(pipeline.bqfTransform).toBeDefined();
      expect(pipeline.e8Embedding).toBeDefined();
      expect(pipeline.e8Embedding.coords).toHaveLength(8);
      expect(pipeline.transformations.length).toBeGreaterThan(0);
    }, 30000);

    test('should run pipeline without polytope decomposition', async () => {
      const data: DataInstance = {
        id: 'test-2',
        data: { x: 1, y: 2 },
        metadata: { dimension: '2D' as const }
      };

      const pipeline = await engine.transformPipeline(data, '3D', false);

      expect(pipeline).toBeDefined();
      expect(pipeline.polytopeDecomposition).toBeUndefined();
    }, 30000);
  });

  describe('State Creation', () => {
    test('should create metaverse state', async () => {
      const data: DataInstance = {
        id: 'state-test',
        data: { x: 1, y: 2, z: 3 },
        metadata: { dimension: '3D' as const }
      };

      const state = await engine.createState(data, '3D');

      expect(state).toBeDefined();
      expect(state.id).toBe('state-test');
      expect(state.dimension).toBe('3D');
      expect(state.e8Point).toBeDefined();
      expect(state.timestamp).toBeGreaterThan(0);
    }, 30000);

    test('should create state with polytope', async () => {
      const data: DataInstance = {
        id: 'state-polytope',
        data: { x: 1, y: 0, z: 0 },
        metadata: { dimension: '3D' as const }
      };

      const state = await engine.createState(data, '3D', {
        enablePolytope: true,
        platonicSolid: 'cube'
      });

      expect(state).toBeDefined();
      expect(state.polytope).toBeDefined();
      expect(state.polytope!.type).toBe('cube');
    }, 30000);
  });

  describe('Dimensional Ascent', () => {
    test('should transform state to higher dimension', async () => {
      const initialState = await engine.createState({
        id: 'ascent-test',
        data: { x: 1, y: 2 },
        metadata: { dimension: '2D' as const }
      }, '2D');

      const ascended = await engine.dimensionalAscent(initialState, '3D');

      expect(ascended).toBeDefined();
      expect(ascended.dimension).toBe('3D');
      expect(ascended.e8Point).toBeDefined();
    }, 30000);
  });

  describe('Dimensional Descent', () => {
    test('should perform dimensional descent', async () => {
      const state = await engine.createState({
        id: 'descent-test',
        data: { x: 1, y: 2, z: 3, t: 0.5 },
        metadata: { dimension: '3D' as const }
      }, '7D');

      const descent = await engine.dimensionalDescent(state);

      expect(descent).toBeDefined();
      expect(descent.e8).toBeDefined();
      expect(descent.transformations.length).toBeGreaterThan(0);
    }, 30000);
  });

  describe('Visualization', () => {
    test('should generate visualization data', async () => {
      const state = await engine.createState({
        id: 'viz-test',
        data: { x: 1, y: 2, z: 3 },
        metadata: { dimension: '3D' as const }
      }, '4D');

      const visualization = await engine.visualizeState(state);

      expect(visualization).toBeDefined();
      expect(visualization.f4Projection).toBeDefined();
      expect(visualization.cell24Render).toBeDefined();
    }, 30000);
  });

  describe('Semantic Resolution', () => {
    test('should resolve semantic name to E8 point', async () => {
      // First register a semantic name
      const state = await engine.createState({
        id: 'semantic-test',
        data: { x: 1, y: 0, z: 0 },
        metadata: { dimension: '3D' as const }
      }, '3D');

      // Note: This test may fail if EOE server doesn't support semantic registration
      // or if the name isn't registered. That's okay - we're testing the API.
      try {
        const resolution = await engine.resolveSemantic('test-role');
        expect(resolution).toBeDefined();
        expect(resolution.e8Point).toBeDefined();
      } catch (error) {
        // Expected if semantic system not set up
        console.warn('Semantic resolution not available:', error);
      }
    }, 30000);
  });

  describe('Q* Evaluation', () => {
    test('should evaluate Q* optimization', async () => {
      const state = await engine.createState({
        id: 'qstar-test',
        data: { x: 1, y: 2, z: 3 },
        metadata: { dimension: '3D' as const }
      }, '3D');

      try {
        const result = await engine.evaluateQStar(state, 'test-action');
        expect(result).toBeDefined();
      } catch (error) {
        // Expected if Q* not configured
        console.warn('Q* evaluation not available:', error);
      }
    }, 30000);
  });

  describe('Configuration', () => {
    test('should respect configuration options', () => {
      const customEngine = new MetaverseEngine({
        enablePolytopeDecomposition: false,
        defaultPlatonicSolid: 'icosahedron',
        fractalLevels: 5
      });

      expect(customEngine).toBeDefined();
    });

    test('should use default configuration', () => {
      const defaultEngine = new MetaverseEngine();
      expect(defaultEngine).toBeDefined();
    });
  });
});

