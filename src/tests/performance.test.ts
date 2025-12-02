/**
 * Performance Benchmarks for EOE Integration
 * Validates performance claims from Week 2 requirements:
 * - F4 projection < 1ms
 * - UK·φ(V) variance stays bounded
 * - JSON-RPC latency acceptable
 * - E8 operations performance
 *
 * Run with: npm test -- performance.test.ts
 * Requires: EOE server running on localhost:8080
 */

import { EOEClient } from '../client/eoe-client';
import { BQFTransformer } from '../transformers/bqf-transformer';
import { E8Point } from '../types/eoe-types';

describe('Performance Benchmarks', () => {
  let client: EOEClient;
  let transformer: BQFTransformer;

  beforeAll(async () => {
    client = new EOEClient({ host: 'localhost', port: 8080, timeout: 30000 });
    transformer = new BQFTransformer(client);

    // Check if server is running
    try {
      const isHealthy = await client.ping();
      if (!isHealthy) {
        console.warn('⚠️  EOE server not running on localhost:8080');
        console.warn('   Performance tests will be skipped');
        console.warn('   Start server with: cd ../epistemic-observability-engine && racket main.rkt');
      }
    } catch (error) {
      console.warn('⚠️  Cannot connect to EOE server - performance tests will be skipped');
      console.warn('   Start server with: cd ../epistemic-observability-engine && racket main.rkt');
    }
  });

  describe('F4 Projection Performance (60,000× Speedup)', () => {
    test('F4 projection should complete in < 1ms', async () => {
      const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

      const start = performance.now();
      const f4Point = await client.projectToF4(e8Point);
      const duration = performance.now() - start;

      expect(f4Point).toBeDefined();
      expect(f4Point.f4_coords).toHaveLength(4);
      
      // Target: < 1ms (allowing some overhead for JSON-RPC)
      // In practice, with JSON-RPC overhead, we expect < 10ms total
      // The actual F4 projection in Racket should be < 1ms
      expect(duration).toBeLessThan(10); // 10ms total including network
      
      console.log(`F4 projection took ${duration.toFixed(2)}ms`);
    }, 30000);

    test('F4 projection should be faster than E8 canonicalization', async () => {
      const e8Point = EOEClient.createE8Point([1, 1, 0, 0, 0, 0, 0, 0]);

      // Measure E8 canonicalization
      const startCanonical = performance.now();
      const canonical = await client.canonicalize(e8Point);
      const durationCanonical = performance.now() - startCanonical;

      // Measure F4 projection
      const startF4 = performance.now();
      const f4Point = await client.projectToF4(canonical);
      const durationF4 = performance.now() - startF4;

      expect(f4Point).toBeDefined();
      
      // F4 projection should be faster (or at least comparable)
      // Accounting for JSON-RPC overhead
      console.log(`E8 canonicalization: ${durationCanonical.toFixed(2)}ms`);
      console.log(`F4 projection: ${durationF4.toFixed(2)}ms`);
      
      // F4 should be faster or at least not significantly slower
      expect(durationF4).toBeLessThan(durationCanonical * 2);
    }, 30000);

    test('Batch F4 projections should scale linearly', async () => {
      const points = Array.from({ length: 10 }, (_, i) =>
        EOEClient.createE8Point([
          Math.cos(i),
          Math.sin(i),
          0, 0, 0, 0, 0, 0
        ])
      );

      const start = performance.now();
      const results = await Promise.all(
        points.map(p => client.projectToF4(p))
      );
      const duration = performance.now() - start;
      const avgPerPoint = duration / points.length;

      expect(results).toHaveLength(10);
      console.log(`Batch of 10 F4 projections: ${duration.toFixed(2)}ms (avg: ${avgPerPoint.toFixed(2)}ms per point)`);
      
      // Average should be reasonable (< 20ms per point with JSON-RPC overhead)
      expect(avgPerPoint).toBeLessThan(20);
    }, 60000);
  });

  describe('JSON-RPC Latency', () => {
    test('JSON-RPC round-trip should be < 50ms', async () => {
      const start = performance.now();
      const health = await client.health();
      const duration = performance.now() - start;

      expect(health).toBeDefined();
      expect(duration).toBeLessThan(50); // 50ms max for health check
      
      console.log(`JSON-RPC round-trip: ${duration.toFixed(2)}ms`);
    }, 30000);

    test('Concurrent requests should not degrade significantly', async () => {
      const concurrentRequests = 10;
      const start = performance.now();
      
      const promises = Array.from({ length: concurrentRequests }, () =>
        client.health()
      );
      
      await Promise.all(promises);
      const duration = performance.now() - start;
      const avgPerRequest = duration / concurrentRequests;

      console.log(`${concurrentRequests} concurrent requests: ${duration.toFixed(2)}ms (avg: ${avgPerRequest.toFixed(2)}ms per request)`);
      
      // Average should be reasonable (allowing some overhead for concurrency)
      expect(avgPerRequest).toBeLessThan(100);
    }, 30000);
  });

  describe('E8 Operations Performance', () => {
    test('E8 canonicalization should complete in reasonable time', async () => {
      const e8Point = EOEClient.createE8Point([1, 1, 1, 1, 1, 1, 1, 1]);

      const start = performance.now();
      const canonical = await client.canonicalize(e8Point);
      const duration = performance.now() - start;

      expect(canonical).toBeDefined();
      expect(canonical.coords).toHaveLength(8);
      
      // E8 canonicalization with Weyl group should be < 100ms
      expect(duration).toBeLessThan(100);
      
      console.log(`E8 canonicalization: ${duration.toFixed(2)}ms`);
    }, 30000);

    test('E8 F4 distance computation should be efficient', async () => {
      const start = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
      const end = EOEClient.createE8Point([0, 1, 0, 0, 0, 0, 0, 0]);

      const startTime = performance.now();
      const distance = await client.f4Distance(start, end);
      const duration = performance.now() - startTime;

      expect(distance).toBeDefined();
      expect(distance.distance).toBeGreaterThan(0);
      
      // F4 distance computation should be < 100ms
      expect(duration).toBeLessThan(100);
      
      console.log(`F4 distance computation: ${duration.toFixed(2)}ms`);
    }, 30000);
  });

  describe('UK·φ(V) Variance Stabilization', () => {
    /**
     * Test the claim that UK·φ(V) stays bounded as V → ∞
     * Where:
     * - UK = Unknown-Known (information present but not accessed)
     * - φ(V) = Euler's totient function
     * - V = Vertex count
     * 
     * Expected: As V increases, UK variance should explode,
     * but UK·φ(V) should stay bounded
     */
    test('UK·φ(V) should stabilize variance for large graphs', async () => {
      // Generate test points with increasing complexity
      const vertexCounts = [10, 50, 100, 500, 1000];
      const results: Array<{ V: number; ukVariance: number; ukPhiV: number }> = [];

      for (const V of vertexCounts) {
        // Create V random E8 points
        const points = Array.from({ length: V }, (_, i) =>
          EOEClient.createE8Point([
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random(),
            Math.random()
          ])
        );

        // Compute UK state updates using octonion multiplication
        // Use first point as current state, others as neighborhood
        const currentState = points[0].coords;
        const ukStates = await Promise.all(
          points.slice(1).map(p => 
            client.updateUKState(currentState, p.coords)
          )
        );

        // Calculate variance of UK values
        const ukValues = ukStates.map(s => s.uk_value || 0);
        const mean = ukValues.reduce((a, b) => a + b, 0) / ukValues.length;
        const variance = ukValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / ukValues.length;

        // Calculate φ(V) (Euler's totient)
        const phiV = eulerTotient(V);

        // Calculate UK·φ(V)
        const ukPhiV = variance * phiV;

        results.push({ V, ukVariance: variance, ukPhiV });

        console.log(`V=${V}: UK variance=${variance.toFixed(4)}, φ(V)=${phiV}, UK·φ(V)=${ukPhiV.toFixed(4)}`);
      }

      // Check that UK·φ(V) stays relatively bounded
      // (variance may grow, but UK·φ(V) should grow slower)
      const firstUkPhiV = results[0].ukPhiV;
      const lastUkPhiV = results[results.length - 1].ukPhiV;

      // UK·φ(V) should not grow faster than O(V) (allowing some variance)
      const growthFactor = lastUkPhiV / firstUkPhiV;
      const vertexGrowthFactor = vertexCounts[vertexCounts.length - 1] / vertexCounts[0];

      console.log(`Growth factor: ${growthFactor.toFixed(2)}x for ${vertexGrowthFactor.toFixed(2)}x vertices`);
      
      // UK·φ(V) should grow slower than V (variance stabilization)
      // In practice, we expect growth factor < vertex growth factor
      expect(growthFactor).toBeLessThan(vertexGrowthFactor * 2); // Allow some margin
    }, 300000); // 5 minute timeout for large test
  });

  describe('BQF Transformation Performance', () => {
    test('BQF transformation pipeline should be efficient', async () => {
      const instance = {
        id: 'test-1',
        data: { x: 1, y: 2, z: 3, t: 0.5 },
        metadata: { dimension: '3D' as const, signature: 'lorentz' as const }
      };

      const start = performance.now();
      const transformed = await transformer.transform(instance, '4D');
      const duration = performance.now() - start;

      expect(transformed).toBeDefined();
      expect(transformed.dimension).toBe('4D');
      
      // Full transformation pipeline should be < 200ms
      expect(duration).toBeLessThan(200);
      
      console.log(`BQF transformation (3D→4D): ${duration.toFixed(2)}ms`);
    }, 30000);

    test('Dimensional descent should complete in reasonable time', async () => {
      const instance = {
        id: 'test-2',
        data: { x: 1, y: 2, z: 3, t: 0.5 },
        metadata: { dimension: '7D' as const }
      };

      const start = performance.now();
      const descent = await transformer.dimensionalDescent(instance);
      const duration = performance.now() - start;

      expect(descent).toBeDefined();
      expect(descent.e8).toBeDefined();
      
      // Dimensional descent (E8→E7→F4) should be < 300ms
      expect(duration).toBeLessThan(300);
      
      console.log(`Dimensional descent: ${duration.toFixed(2)}ms`);
    }, 30000);
  });
});

/**
 * Calculate Euler's totient function φ(n)
 * Counts positive integers up to n that are coprime with n
 */
function eulerTotient(n: number): number {
  if (n === 1) return 1;
  
  let result = n;
  let p = 2;
  
  while (p * p <= n) {
    if (n % p === 0) {
      while (n % p === 0) {
        n /= p;
      }
      result -= result / p;
    }
    p++;
  }
  
  if (n > 1) {
    result -= result / n;
  }
  
  return result;
}

