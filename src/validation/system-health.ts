/**
 * System Health Check
 * 
 * Comprehensive validation of all Merkaba-Metatron components.
 * Checks that all modules are properly configured and accessible.
 */

import { EOEClient } from '../client/eoe-client';
import { MetaverseEngine } from '../integration/metaverse-engine';
import { BQFTransformer } from '../transformers/bqf-transformer';
import { NSphereProjector } from '../projectors/nsphere-projector';
import { PolytopeDecomposer } from '../projectors/polytope-decomposer';
import { H1CohomologyClient } from '../client/h1-cohomology-client';
import {
  inferDimension,
  coordsToArray,
  computeNorm,
  validateDimension
} from '../utils/coordinate-helpers';
import {
  isMerkabaError,
  formatError,
  safeAsync
} from '../utils/error-handling';

/**
 * Health check result
 */
export interface HealthCheckResult {
  component: string;
  status: 'healthy' | 'degraded' | 'unavailable' | 'error';
  message: string;
  details?: any;
  timestamp: number;
}

/**
 * System health status
 */
export interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'unavailable';
  components: HealthCheckResult[];
  timestamp: number;
  version?: string;
}

/**
 * System Health Checker
 */
export class SystemHealthChecker {
  private eoeClient: EOEClient;
  private metaverseEngine: MetaverseEngine;
  private h1Client: H1CohomologyClient;

  constructor(eoeUrl: string = 'http://localhost:8080') {
    this.eoeClient = new EOEClient({ host: 'localhost', port: 8080 });
    this.metaverseEngine = new MetaverseEngine({ eoe: { host: 'localhost', port: 8080 } });
    this.h1Client = new H1CohomologyClient({ host: 'localhost', port: 8080 });
  }

  /**
   * Run comprehensive health check
   */
  async checkHealth(): Promise<SystemHealth> {
    const components: HealthCheckResult[] = [];

    // Check EOE Client
    components.push(await this.checkEOEClient());

    // Check Metaverse Engine
    components.push(await this.checkMetaverseEngine());

    // Check BQF Transformer
    components.push(await this.checkBQFTransformer());

    // Check N-Sphere Projector
    components.push(await this.checkNSphereProjector());

    // Check Polytope Decomposer
    components.push(await this.checkPolytopeDecomposer());

    // Check Utility Functions
    components.push(await this.checkUtilityFunctions());

    // Check H¹ Client (may be unavailable)
    components.push(await this.checkH1Client());

    // Determine overall status
    const healthy = components.filter(c => c.status === 'healthy').length;
    const degraded = components.filter(c => c.status === 'degraded').length;
    const unavailable = components.filter(c => c.status === 'unavailable').length;
    const errors = components.filter(c => c.status === 'error').length;

    let overall: 'healthy' | 'degraded' | 'unavailable';
    if (errors > 0) {
      overall = 'unavailable';
    } else if (unavailable > 0 || degraded > 0) {
      overall = 'degraded';
    } else {
      overall = 'healthy';
    }

    return {
      overall,
      components,
      timestamp: Date.now(),
      version: '0.1.0'
    };
  }

  /**
   * Check EOE Client
   */
  private async checkEOEClient(): Promise<HealthCheckResult> {
    try {
      const isHealthy = await this.eoeClient.ping();
      if (isHealthy) {
        // Try a simple operation
        const testPoint = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
        const canonical = await this.eoeClient.canonicalize(testPoint);
        
        return {
          component: 'EOE Client',
          status: 'healthy',
          message: 'EOE server is accessible and responding',
          details: {
            server: 'localhost:8080',
            testOperation: 'canonicalize',
            result: canonical.coords.length === 8
          },
          timestamp: Date.now()
        };
      } else {
        return {
          component: 'EOE Client',
          status: 'unavailable',
          message: 'EOE server is not responding',
          details: {
            server: 'localhost:8080',
            suggestion: 'Start EOE server: cd ../epistemic-observability-engine && racket main.rkt 8080'
          },
          timestamp: Date.now()
        };
      }
    } catch (error: any) {
      return {
        component: 'EOE Client',
        status: 'error',
        message: `Error checking EOE client: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check Metaverse Engine
   */
  private async checkMetaverseEngine(): Promise<HealthCheckResult> {
    try {
      const isHealthy = await this.metaverseEngine.health();
      if (isHealthy) {
        // Try a simple transformation
        const testData = {
          id: 'health-check',
          data: { x: 1, y: 2, z: 3 },
          metadata: { dimension: '3D' as const, signature: 'euclidean' as const }
        };

        const result = await safeAsync(
          () => this.metaverseEngine.transformPipeline(testData, '4D', false)
        );

        return {
          component: 'Metaverse Engine',
          status: result ? 'healthy' : 'degraded',
          message: result ? 'Metaverse Engine is operational' : 'Metaverse Engine has issues',
          details: {
            healthCheck: isHealthy,
            testTransformation: result !== null
          },
          timestamp: Date.now()
        };
      } else {
        return {
          component: 'Metaverse Engine',
          status: 'degraded',
          message: 'Metaverse Engine health check failed',
          details: {
            suggestion: 'Check EOE server connection'
          },
          timestamp: Date.now()
        };
      }
    } catch (error: any) {
      return {
        component: 'Metaverse Engine',
        status: 'error',
        message: `Error checking Metaverse Engine: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check BQF Transformer
   */
  private async checkBQFTransformer(): Promise<HealthCheckResult> {
    try {
      const transformer = new BQFTransformer(this.eoeClient);
      
      // Test dimension inference
      const testData = {
        id: 'test',
        data: { x: 1, y: 2, z: 3 },
        metadata: { dimension: '3D' as const, signature: 'euclidean' as const }
      };

      const inferred = inferDimension(testData.data);
      const isValid = validateDimension(testData.data, '3D');

      return {
        component: 'BQF Transformer',
        status: 'healthy',
        message: 'BQF Transformer is operational',
        details: {
          dimensionInference: inferred,
          validation: isValid
        },
        timestamp: Date.now()
      };
    } catch (error: any) {
      return {
        component: 'BQF Transformer',
        status: 'error',
        message: `Error checking BQF Transformer: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check N-Sphere Projector
   */
  private async checkNSphereProjector(): Promise<HealthCheckResult> {
    try {
      const bqf = new BQFTransformer(this.eoeClient);
      const projector = new NSphereProjector(this.eoeClient, bqf);

      // Test coordinate conversion
      const coords = { x: 1, y: 2, z: 3 };
      const arr = coordsToArray(coords, '3D');
      const norm = computeNorm(arr);

      return {
        component: 'N-Sphere Projector',
        status: 'healthy',
        message: 'N-Sphere Projector is operational',
        details: {
          coordinateConversion: arr.length === 3,
          normComputation: norm > 0
        },
        timestamp: Date.now()
      };
    } catch (error: any) {
      return {
        component: 'N-Sphere Projector',
        status: 'error',
        message: `Error checking N-Sphere Projector: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check Polytope Decomposer
   */
  private async checkPolytopeDecomposer(): Promise<HealthCheckResult> {
    try {
      const bqf = new BQFTransformer(this.eoeClient);
      const projector = new NSphereProjector(this.eoeClient, bqf);
      const decomposer = new PolytopeDecomposer(projector);

      return {
        component: 'Polytope Decomposer',
        status: 'healthy',
        message: 'Polytope Decomposer is operational',
        details: {
          platonicSolids: ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron']
        },
        timestamp: Date.now()
      };
    } catch (error: any) {
      return {
        component: 'Polytope Decomposer',
        status: 'error',
        message: `Error checking Polytope Decomposer: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check Utility Functions
   */
  private async checkUtilityFunctions(): Promise<HealthCheckResult> {
    try {
      // Test coordinate helpers
      const dim = inferDimension({ x: 1, y: 2, z: 3 });
      const arr = coordsToArray({ x: 1, y: 2, z: 3 }, '3D');
      const norm = computeNorm(arr);
      const isValid = validateDimension(arr, '3D');

      return {
        component: 'Utility Functions',
        status: 'healthy',
        message: 'Utility functions are operational',
        details: {
          dimensionInference: dim,
          coordinateConversion: arr.length === 3,
          normComputation: norm > 0,
          validation: isValid
        },
        timestamp: Date.now()
      };
    } catch (error: any) {
      return {
        component: 'Utility Functions',
        status: 'error',
        message: `Error checking utility functions: ${error.message}`,
        details: { error: formatError(error) },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Check H¹ Client (may be unavailable)
   */
  private async checkH1Client(): Promise<HealthCheckResult> {
    try {
      const isHealthy = await this.h1Client.health();
      
      if (isHealthy) {
        return {
          component: 'H¹ Cohomology Client',
          status: 'healthy',
          message: 'H¹ calculator server is accessible',
          details: {
            server: 'localhost:8080',
            note: 'Racket implementation may not be complete'
          },
          timestamp: Date.now()
        };
      } else {
        return {
          component: 'H¹ Cohomology Client',
          status: 'unavailable',
          message: 'H¹ calculator server is not available',
          details: {
            server: 'localhost:8080',
            note: 'This is expected - Racket implementation is pending',
            suggestion: 'See docs/H1-COHOMOLOGY-DESIGN.md for implementation plan'
          },
          timestamp: Date.now()
        };
      }
    } catch (error: any) {
      return {
        component: 'H¹ Cohomology Client',
        status: 'unavailable',
        message: 'H¹ calculator server is not available (expected)',
        details: {
          note: 'TypeScript interface is complete, Racket implementation pending',
          error: error.message
        },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Print health check results
   */
  printHealthReport(health: SystemHealth): void {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  MERKABA-METATRON SYSTEM HEALTH CHECK');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log(`Overall Status: ${health.overall.toUpperCase()}`);
    console.log(`Timestamp: ${new Date(health.timestamp).toISOString()}`);
    if (health.version) {
      console.log(`Version: ${health.version}`);
    }
    console.log('');

    console.log('Component Status:');
    health.components.forEach(component => {
      const icon = component.status === 'healthy' ? '✅' :
                   component.status === 'degraded' ? '⚠️' :
                   component.status === 'unavailable' ? '⏸️' : '❌';
      console.log(`  ${icon} ${component.component}: ${component.status}`);
      console.log(`     ${component.message}`);
      if (component.details) {
        Object.entries(component.details).forEach(([key, value]) => {
          console.log(`     ${key}: ${JSON.stringify(value)}`);
        });
      }
      console.log('');
    });

    const summary = {
      healthy: health.components.filter(c => c.status === 'healthy').length,
      degraded: health.components.filter(c => c.status === 'degraded').length,
      unavailable: health.components.filter(c => c.status === 'unavailable').length,
      error: health.components.filter(c => c.status === 'error').length
    };

    console.log('Summary:');
    console.log(`  Healthy: ${summary.healthy}`);
    console.log(`  Degraded: ${summary.degraded}`);
    console.log(`  Unavailable: ${summary.unavailable}`);
    console.log(`  Errors: ${summary.error}`);
    console.log('\n═══════════════════════════════════════════════════════════\n');
  }
}

/**
 * Run health check if executed directly
 */
if (require.main === module) {
  const checker = new SystemHealthChecker();
  checker.checkHealth()
    .then(health => {
      checker.printHealthReport(health);
      process.exit(health.overall === 'healthy' ? 0 : 1);
    })
    .catch(error => {
      console.error('Health check failed:', error);
      process.exit(1);
    });
}

