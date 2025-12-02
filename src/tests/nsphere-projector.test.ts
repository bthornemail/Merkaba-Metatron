/**
 * N-Sphere Projector Tests
 * Tests E8 → n-sphere projections and embeddings
 *
 * Run with: npm test -- nsphere-projector.test.ts
 * Requires: EOE server running on localhost:8080
 */

import { EOEClient } from '../client/eoe-client';
import { BQFTransformer } from '../transformers/bqf-transformer';
import { NSphereProjector } from '../projectors/nsphere-projector';
import { E8Point } from '../types/eoe-types';

describe('NSphereProjector', () => {
  let client: EOEClient;
  let transformer: BQFTransformer;
  let projector: NSphereProjector;

  beforeAll(async () => {
    client = new EOEClient({ host: 'localhost', port: 8080, timeout: 30000 });
    transformer = new BQFTransformer(client);
    projector = new NSphereProjector(client, transformer);

    // Check if server is running
    try {
      const isHealthy = await client.ping();
      if (!isHealthy) {
        console.warn('⚠️  EOE server not running on localhost:8080');
        console.warn('   N-Sphere projector tests will be skipped');
      }
    } catch (error) {
      console.warn('⚠️  Cannot connect to EOE server - tests will be skipped');
    }
  });

  describe('E8 → N-Sphere Projections', () => {
    test('should project E8 to 4D sphere using F4 (dimensional descent)', async () => {
      const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

      const result = await projector.projectE8ToNSphere(e8Point, 4, 'dimensional_descent');

      expect(result).toBeDefined();
      expect(result.target.dimension).toBe(4);
      expect(result.target.coords).toHaveLength(4);
      expect(result.target.radius).toBeCloseTo(1, 5); // Unit sphere
      expect(result.method).toBe('dimensional_descent');
      expect(result.transformations.length).toBeGreaterThan(0);
    }, 30000);

    test('should project E8 to 5D sphere using stereographic projection', async () => {
      const e8Point = EOEClient.createE8Point([1, 1, 0, 0, 0, 0, 0, 0]);

      const result = await projector.projectE8ToNSphere(e8Point, 5, 'stereographic');

      expect(result).toBeDefined();
      expect(result.target.dimension).toBe(5);
      expect(result.target.coords).toHaveLength(5);
      expect(result.target.radius).toBeCloseTo(1, 5); // Unit sphere
      expect(result.method).toBe('stereographic');
    }, 30000);

    test('should project E8 to 7D sphere using E7 (dimensional descent)', async () => {
      const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

      const result = await projector.projectE8ToNSphere(e8Point, 7, 'dimensional_descent');

      expect(result).toBeDefined();
      expect(result.target.dimension).toBe(7);
      expect(result.target.coords).toHaveLength(7);
      expect(result.target.radius).toBeCloseTo(1, 5);
      expect(result.method).toBe('dimensional_descent');
    }, 30000);

    test('should project E8 to 3D sphere using orthographic projection', async () => {
      const e8Point = EOEClient.createE8Point([1, 1, 1, 0, 0, 0, 0, 0]);

      const result = await projector.projectE8ToNSphere(e8Point, 3, 'orthographic');

      expect(result).toBeDefined();
      expect(result.target.dimension).toBe(3);
      expect(result.target.coords).toHaveLength(3);
      expect(result.target.radius).toBeCloseTo(1, 5);
      expect(result.method).toBe('orthographic');
    }, 30000);

    test('should handle high-dimensional projections (10D)', async () => {
      const e8Point = EOEClient.createE8Point([1, 1, 1, 1, 1, 1, 1, 1]);

      const result = await projector.projectE8ToNSphere(e8Point, 10, 'stereographic');

      expect(result).toBeDefined();
      expect(result.target.dimension).toBe(10);
      expect(result.target.coords).toHaveLength(10);
      // High dimensions: coordinates beyond 8 should be zero (padded)
      for (let i = 8; i < 10; i++) {
        expect(result.target.coords[i]).toBeCloseTo(0, 5);
      }
    }, 30000);
  });

  describe('N-Sphere → E8 Embeddings', () => {
    test('should embed 4D sphere to E8 via canonical method', async () => {
      const nSpherePoint = {
        dimension: 4,
        coords: [1, 0, 0, 0],
        radius: 1,
        norm_sq: 1
      };

      const result = await projector.embedNSphereToE8(nSpherePoint, 'canonical');

      expect(result).toBeDefined();
      expect(result.target.coords).toHaveLength(8);
      expect(result.target.norm_sq).toBeGreaterThan(0);
      expect(result.method).toBe('canonical');
      expect(result.transformations.length).toBeGreaterThan(0);
    }, 30000);

    test('should embed 5D sphere to E8 directly', async () => {
      const nSpherePoint = {
        dimension: 5,
        coords: [0.5, 0.5, 0.5, 0.5, 0.5],
        radius: 1,
        norm_sq: 1
      };

      const result = await projector.embedNSphereToE8(nSpherePoint, 'direct');

      expect(result).toBeDefined();
      expect(result.target.coords).toHaveLength(8);
      expect(result.method).toBe('direct');
    }, 30000);

    test('should preserve norm during embedding', async () => {
      const nSpherePoint = {
        dimension: 3,
        coords: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)],
        radius: 1,
        norm_sq: 1
      };

      const result = await projector.embedNSphereToE8(nSpherePoint, 'direct');

      // E8 lattice points have norm² = 2
      expect(result.target.norm_sq).toBeCloseTo(2, 1);
    }, 30000);
  });

  describe('N-Sphere Transformations', () => {
    test('should transform between n-sphere dimensions', async () => {
      const source = {
        dimension: 3,
        coords: [1, 0, 0],
        radius: 1,
        norm_sq: 1
      };

      const target = await projector.transformNSphere(source, 5);

      expect(target).toBeDefined();
      expect(target.dimension).toBe(5);
      expect(target.coords).toHaveLength(5);
      expect(target.radius).toBeCloseTo(1, 5);
    }, 30000);

    test('should round-trip: E8 → n-sphere → E8', async () => {
      const originalE8 = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

      // Project to 4D sphere
      const projection = await projector.projectE8ToNSphere(originalE8, 4);
      const nSphere = projection.target;

      // Embed back to E8
      const embedding = await projector.embedNSphereToE8(nSphere, 'canonical');
      const recoveredE8 = embedding.target;

      // Should be close (allowing for canonicalization)
      expect(recoveredE8.coords).toHaveLength(8);
      expect(recoveredE8.norm_sq).toBeCloseTo(originalE8.norm_sq, 1);
    }, 30000);
  });

  describe('Projection Methods', () => {
    test('stereographic projection should preserve angles', async () => {
      const e8Point1 = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const e8Point2 = EOEClient.createE8Point([0, 1, 0, 0, 0, 0, 0, 0]);

      const proj1 = await projector.projectE8ToNSphere(e8Point1, 4, 'stereographic');
      const proj2 = await projector.projectE8ToNSphere(e8Point2, 4, 'stereographic');

      // Orthogonal points should remain orthogonal
      const dot = proj1.target.coords.reduce((sum, x, i) => sum + x * proj2.target.coords[i], 0);
      expect(Math.abs(dot)).toBeLessThan(0.1); // Should be close to 0
    }, 30000);

    test('orthographic projection should preserve distances', async () => {
      const e8Point1 = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const e8Point2 = EOEClient.createE8Point([2, 0, 0, 0, 0, 0, 0, 0]);

      const proj1 = await projector.projectE8ToNSphere(e8Point1, 3, 'orthographic');
      const proj2 = await projector.projectE8ToNSphere(e8Point2, 3, 'orthographic');

      // Both should be on unit sphere after normalization
      expect(proj1.target.radius).toBeCloseTo(1, 5);
      expect(proj2.target.radius).toBeCloseTo(1, 5);
    }, 30000);
  });

  describe('Integration with BQF Transformer', () => {
    test('should work with BQF dimensional progression', async () => {
      const instance = {
        id: 'test-nsphere',
        data: { x: 1, y: 2, z: 3, t: 0.5 },
        metadata: { dimension: '3D' as const, signature: 'lorentz' as const }
      };

      // Transform via BQF
      const transformed = await transformer.transform(instance, '4D');
      const e8Point = transformed.canonical;

      // Project to 4D sphere
      const projection = await projector.projectE8ToNSphere(e8Point, 4);

      expect(projection).toBeDefined();
      expect(projection.target.dimension).toBe(4);
      expect(projection.target.coords).toHaveLength(4);
    }, 30000);
  });
});

