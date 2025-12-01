/**
 * Integration Tests for TypeScript ↔ Racket Communication
 * Tests EOE JSON-RPC client against live Racket backend
 *
 * Run with: npm test
 * Requires: EOE server running on localhost:8080
 */

import { EOEClient } from '../client/eoe-client';
import { BQFTransformer } from '../transformers/bqf-transformer';
import { E8Point } from '../types/eoe-types';

describe('EOE JSON-RPC Integration Tests', () => {
  let client: EOEClient;
  let transformer: BQFTransformer;

  beforeAll(async () => {
    client = new EOEClient({ host: 'localhost', port: 8080, timeout: 10000 });
    transformer = new BQFTransformer(client);

    // Check if server is running
    const isHealthy = await client.ping();
    if (!isHealthy) {
      console.warn('⚠️  EOE server not running on localhost:8080');
      console.warn('   Start server with: cd ../epistemic-observability-engine && racket main.rkt');
    }
  });

  describe('Health & Metrics', () => {
    test('should get health status', async () => {
      const health = await client.health();
      expect(health).toHaveProperty('status');
      expect(health.status).toBe('healthy');
      expect(health).toHaveProperty('request_count');
    });

    test('should get metrics', async () => {
      const metrics = await client.metrics();
      expect(metrics).toHaveProperty('request_count');
      expect(metrics).toHaveProperty('metrics');
    });
  });

  describe('E8 Lattice Operations', () => {
    test('should canonicalize E8 vector', async () => {
      const vector = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const canonical = await client.canonicalize(vector);

      expect(canonical).toHaveProperty('coords');
      expect(canonical.coords).toHaveLength(8);
      expect(canonical).toHaveProperty('norm_sq');
    });

    test('should handle multiple canonicalizations', async () => {
      const vectors = [
        [1, 0, 0, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0, 0, 0],
        [0, 0, 1, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0, 0, 0],
      ];

      const results = await Promise.all(
        vectors.map(v => client.canonicalize(EOEClient.createE8Point(v)))
      );

      expect(results).toHaveLength(4);
      results.forEach(result => {
        expect(result.coords).toHaveLength(8);
      });
    });

    test('should register and resolve semantic names', async () => {
      const name = 'test-role-' + Date.now();
      const vector = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

      // Register
      const registration = await client.registerSemantic(name, vector);
      expect(registration.name).toBe(name);
      expect(registration.registered).toBe(true);

      // Resolve
      const resolution = await client.resolveName(name);
      expect(resolution.name).toBe(name);
      expect(resolution.point).toHaveLength(8);
      expect(resolution.path).toBeInstanceOf(Array);
    });
  });

  describe('F4 Projection (60,000× Speedup)', () => {
    test('should project E8 to F4', async () => {
      const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const f4Point = await client.projectToF4(e8Point);

      expect(f4Point).toHaveProperty('f4_coords');
      expect(f4Point.f4_coords).toHaveLength(4);
      expect(f4Point).toHaveProperty('norm_sq');
    });

    test('should compute F4 RBAC distance', async () => {
      const role1 = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const role2 = EOEClient.createE8Point([0, 1, 0, 0, 0, 0, 0, 0]);

      const result = await client.f4Distance(role1, role2);

      expect(result).toHaveProperty('distance');
      expect(typeof result.distance).toBe('number');
      expect(result.distance).toBeGreaterThan(0);
    });

    test('should render 24-cell', async () => {
      const state = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const cell24 = await client.render24Cell(state);

      expect(cell24).toHaveProperty('vertices');
      expect(cell24).toHaveProperty('f4_projection');
      expect(cell24.edges).toBe(96);
      expect(cell24.faces).toBe(96);
    });
  });

  describe('E7 Projection (56D Representation)', () => {
    test('should project E8 to E7-56', async () => {
      const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const e7Vec = await client.projectToE7_56(e8Point);

      expect(e7Vec).toHaveProperty('e7_56_coords');
      expect(e7Vec.e7_56_coords).toHaveLength(56);
      expect(e7Vec.dimension).toBe(56);
    });

    test('should compute E7 generation distance', async () => {
      const role1 = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const role2 = EOEClient.createE8Point([0, 1, 0, 0, 0, 0, 0, 0]);

      const result = await client.e7GenerationDistance(role1, role2);

      expect(result).toHaveProperty('generation_distance');
      expect(typeof result.generation_distance).toBe('number');
    });
  });

  describe('G2 Octonion Operations (Non-associative)', () => {
    test('should multiply octonions', async () => {
      const a = [1, 0, 0, 0, 0, 0, 0, 0];
      const b = [0, 1, 0, 0, 0, 0, 0, 0];

      const result = await client.octonionMultiply(a, b);

      expect(result).toHaveProperty('result');
      expect(result.result).toHaveLength(8);
      expect(result.non_associative).toBe(true);
    });

    test('should verify non-associativity: (a·b)·c ≠ a·(b·c)', async () => {
      const a = [1, 0, 0, 0, 0, 0, 0, 0];
      const b = [0, 1, 0, 0, 0, 0, 0, 0];
      const c = [0, 0, 1, 0, 0, 0, 0, 0];

      // Compute (a·b)·c
      const ab = await client.octonionMultiply(a, b);
      const ab_c = await client.octonionMultiply(ab.result, c);

      // Compute a·(b·c)
      const bc = await client.octonionMultiply(b, c);
      const a_bc = await client.octonionMultiply(a, bc.result);

      // They should be different (non-associative)
      const areEqual = ab_c.result.every((val, idx) =>
        Math.abs(val - a_bc.result[idx]) < 1e-10
      );

      expect(areEqual).toBe(false); // Non-associative!
    });
  });

  describe('H4 600-cell (Golden Ratio)', () => {
    test('should zoom role with golden-ratio fractality', async () => {
      const rolePath = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const result = await client.zoomRole(rolePath, 0.5);

      expect(result).toHaveProperty('zoomed_coords');
      expect(result.depth).toBe(0.5);
      expect(result['600_cell_vertex_count']).toBe(120);
    });

    test('should render 600-cell', async () => {
      const state = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const cell600 = await client.render600Cell(state);

      expect(cell600.vertex_count).toBe(120);
      expect(cell600.edges).toBe(720);
      expect(cell600.faces).toBe(1200);
      expect(cell600.cells).toBe(600);
      expect(cell600).toHaveProperty('golden_ratio');
    });
  });

  describe('Q* Optimization', () => {
    test('should evaluate Q* for role and resource', async () => {
      const role = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const resource = EOEClient.createE8Point([0, 1, 0, 0, 0, 0, 0, 0]);

      const result = await client.evaluateQ(role, resource);

      expect(result).toHaveProperty('value');
      expect(result).toHaveProperty('action_plan');
      expect(result.action_plan).toBeInstanceOf(Array);
    });
  });

  describe('BQF Transformation Pipeline', () => {
    test('should transform data instance through BQF', async () => {
      const instance = {
        id: 'test-1',
        data: { x: 1.0, y: 2.0, z: 3.0 },
        metadata: { dimension: '3D' as const }
      };

      const transformed = await transformer.transform(instance);

      expect(transformed.original).toBe(instance);
      expect(transformed.e8Point.coords).toHaveLength(8);
      expect(transformed.canonical.coords).toHaveLength(8);
      expect(transformed.dimension).toBe('3D');
      expect(transformed.bqfForm.form).toContain('x² + y² + z² - t²');
      expect(transformed.transformations).toBeInstanceOf(Array);
      expect(transformed.transformations.length).toBeGreaterThan(0);
    });

    test('should perform dimensional descent E8→E7→F4', async () => {
      const instance = {
        id: 'test-descent',
        data: { a: 1, b: 2, c: 3, d: 4, e: 5 }
      };

      const result = await transformer.dimensionalDescent(instance);

      expect(result.e8.coords).toHaveLength(8);
      expect(result.e7).toHaveProperty('e7_56_coords');
      expect(result.e7.e7_56_coords).toHaveLength(56);
      expect(result.f4).toHaveProperty('f4_coords');
      expect(result.f4.f4_coords).toHaveLength(4);
      expect(result.transformations).toHaveLength(3);
    });

    test('should batch transform multiple instances', async () => {
      const instances = [
        { id: 'batch-1', data: { x: 1 } },
        { id: 'batch-2', data: { x: 2, y: 3 } },
        { id: 'batch-3', data: { x: 4, y: 5, z: 6 } }
      ];

      const results = await transformer.transformBatch(instances);

      expect(results).toHaveLength(3);
      results.forEach((result, idx) => {
        expect(result.original).toBe(instances[idx]);
        expect(result.e8Point.coords).toHaveLength(8);
        expect(result.canonical.coords).toHaveLength(8);
      });
    });
  });

  describe('ZK-STARK Proofs', () => {
    test('should generate ZK canonicalization proof', async () => {
      const vector = [1, 0, 0, 0, 0, 0, 0, 0];
      const result = await client.zkCanonicalize(vector, 256);

      expect(result).toHaveProperty('canonical');
      expect(result).toHaveProperty('proof');
      expect(result.proof).toHaveProperty('f_max');
      expect(result.f_max).toBeLessThanOrEqual(0.00886); // Guaranteed by E8 structure
    });

    test('should verify ZK proof', async () => {
      const vector = [1, 0, 0, 0, 0, 0, 0, 0];

      // Generate proof
      const zkResult = await client.zkCanonicalize(vector);

      // Verify proof
      const verification = await client.zkVerify(
        zkResult.proof,
        vector,
        zkResult.canonical
      );

      expect(verification.valid).toBe(true);
      expect(verification.f_max_bound).toBeLessThanOrEqual(0.00886);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid E8 coordinates', async () => {
      const invalidVector = { coords: [1, 2], norm_sq: 5 }; // Only 2 coords

      await expect(client.canonicalize(invalidVector as E8Point))
        .rejects
        .toThrow();
    });

    test('should handle timeout', async () => {
      const shortTimeoutClient = new EOEClient({
        host: 'localhost',
        port: 8080,
        timeout: 1 // 1ms timeout - will fail
      });

      await expect(
        shortTimeoutClient.canonicalize(EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]))
      ).rejects.toThrow(/timeout/i);
    });

    test('should handle unknown methods', async () => {
      await expect(
        (client as any).call('nonexistent_method', {})
      ).rejects.toThrow(/Unknown method/i);
    });
  });
});
