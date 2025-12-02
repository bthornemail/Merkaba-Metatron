#!/usr/bin/env node

/**
 * Merkaba-Metatron CLI
 * 
 * Command-line interface for Merkaba-Metatron operations.
 * 
 * Usage:
 *   merkaba health          - Check system health
 *   merkaba demo            - Run interactive demo
 *   merkaba transform       - Transform data through pipeline
 *   merkaba project         - Project E8 to n-sphere
 *   merkaba decompose       - Decompose into polytope
 */

import { SystemHealthChecker } from '../validation/system-health';
import { MetaverseDemo } from '../demo/metaverse-demo';
import { MetaverseEngine } from '../integration/metaverse-engine';
import { EOEClient } from '../client/eoe-client';
import { NSphereProjector } from '../projectors/nsphere-projector';
import { PolytopeDecomposer } from '../projectors/polytope-decomposer';
import { BQFTransformer } from '../transformers/bqf-transformer';
import { Dimension } from '../transformers/bqf-transformer';
import { PlatonicSolid } from '../projectors/polytope-decomposer';

const COMMANDS = {
  health: 'Check system health',
  demo: 'Run interactive demo',
  transform: 'Transform data through pipeline',
  project: 'Project E8 to n-sphere',
  decompose: 'Decompose into polytope',
  help: 'Show help message'
};

/**
 * Print help message
 */
function printHelp() {
  console.log('\nMerkaba-Metatron CLI\n');
  console.log('Usage: merkaba <command> [options]\n');
  console.log('Commands:');
  Object.entries(COMMANDS).forEach(([cmd, desc]) => {
    console.log(`  ${cmd.padEnd(12)} ${desc}`);
  });
  console.log('\nExamples:');
  console.log('  merkaba health');
  console.log('  merkaba demo');
  console.log('  merkaba transform --from 3D --to 4D --data "1,2,3,0.5"');
  console.log('  merkaba project --dim 4 --point "1,0,0,0,0,0,0,0"');
  console.log('  merkaba decompose --solid tetrahedron --level 2\n');
}

/**
 * Parse command line arguments
 */
function parseArgs(): { command: string; options: Record<string, any> } {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    return { command: 'help', options: {} };
  }

  const command = args[0];
  const options: Record<string, any> = {};

  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const value = args[i + 1];
      if (value && !value.startsWith('--')) {
        options[key] = value;
        i++;
      } else {
        options[key] = true;
      }
    }
  }

  return { command, options };
}

/**
 * Health check command
 */
async function healthCommand() {
  const checker = new SystemHealthChecker();
  const health = await checker.checkHealth();
  checker.printHealthReport(health);
  process.exit(health.overall === 'healthy' ? 0 : 1);
}

/**
 * Demo command
 */
async function demoCommand() {
  const demo = new MetaverseDemo();
  await demo.runAllDemos();
}

/**
 * Transform command
 */
async function transformCommand(options: Record<string, any>) {
  const from = options.from as Dimension || '3D';
  const to = options.to as Dimension || '4D';
  const dataStr = options.data || '1,2,3,0.5';
  
  const coords = dataStr.split(',').map(s => parseFloat(s.trim()));
  const data = {
    id: 'cli-transform',
    data: coords.reduce((acc, val, i) => {
      const keys = ['x', 'y', 'z', 't', 'w', 'u', 'v', 's'];
      acc[keys[i] || `coord${i}`] = val;
      return acc;
    }, {} as Record<string, number>),
    metadata: { dimension: from, signature: 'euclidean' as const }
  };

  console.log(`\nTransforming from ${from} to ${to}...`);
  console.log(`Input: ${dataStr}\n`);

  const engine = new MetaverseEngine();
  const result = await engine.transformPipeline(data, to, false);

  console.log('Results:');
  console.log(`  E8 Point: [${result.e8Embedding.coords.map(c => c.toFixed(3)).join(', ')}]`);
  console.log(`  E8 Norm²: ${result.e8Embedding.norm_sq?.toFixed(3) || 'N/A'}`);
  
  if (result.nSphereProjection) {
    console.log(`  N-Sphere (${result.nSphereProjection.target.dimension}D):`);
    console.log(`    Coords: [${result.nSphereProjection.target.coords.map(c => c.toFixed(3)).join(', ')}]`);
    console.log(`    Radius: ${result.nSphereProjection.target.radius.toFixed(3)}`);
  }
  console.log('');
}

/**
 * Project command
 */
async function projectCommand(options: Record<string, any>) {
  const dim = parseInt(options.dim || '4', 10);
  const pointStr = options.point || '1,0,0,0,0,0,0,0';
  
  const coords = pointStr.split(',').map(s => parseFloat(s.trim()));
  if (coords.length !== 8) {
    console.error('Error: E8 point must have 8 coordinates');
    process.exit(1);
  }

  console.log(`\nProjecting E8 point to ${dim}D sphere...`);
  console.log(`E8 Point: [${coords.map(c => c.toFixed(3)).join(', ')}]\n`);

  const eoe = new EOEClient();
  const bqf = new BQFTransformer(eoe);
  const projector = new NSphereProjector(eoe, bqf);

  const e8Point = EOEClient.createE8Point(coords);
  const projection = await projector.projectE8ToNSphere(e8Point, dim, 'auto');

  console.log('Results:');
  console.log(`  N-Sphere (${projection.target.dimension}D):`);
  console.log(`    Coords: [${projection.target.coords.map(c => c.toFixed(3)).join(', ')}]`);
  console.log(`    Radius: ${projection.target.radius.toFixed(3)}`);
  console.log(`    Norm²: ${projection.target.norm_sq.toFixed(3)}`);
  console.log(`    Method: ${projection.method}`);
  console.log('');
}

/**
 * Decompose command
 */
async function decomposeCommand(options: Record<string, any>) {
  const solid = (options.solid || 'tetrahedron') as PlatonicSolid;
  const level = parseInt(options.level || '1', 10);
  const centerStr = options.center || '1,0,0';
  const radius = parseFloat(options.radius || '1', 10);

  const centerCoords = centerStr.split(',').map(s => parseFloat(s.trim()));
  
  console.log(`\nDecomposing into ${solid} (level ${level})...`);
  console.log(`Center: [${centerCoords.map(c => c.toFixed(3)).join(', ')}]`);
  console.log(`Radius: ${radius}\n`);

  const eoe = new EOEClient();
  const bqf = new BQFTransformer(eoe);
  const projector = new NSphereProjector(eoe, bqf);
  const decomposer = new PolytopeDecomposer(projector);

  const nSpherePoint = {
    dimension: centerCoords.length,
    coords: centerCoords,
    radius,
    norm_sq: centerCoords.reduce((sum, c) => sum + c * c, 0)
  };

  const result = await decomposer.decomposePlatonicSolid(
    solid,
    nSpherePoint,
    radius,
    level,
    'midpoint'
  );

  console.log('Results:');
  console.log(`  Type: ${result.root.type}`);
  console.log(`  Total Polytopes: ${result.totalPolytopes}`);
  console.log(`  Total Vertices: ${result.totalVertices}`);
  console.log(`  Total Edges: ${result.totalEdges}`);
  console.log(`  Total Faces: ${result.totalFaces}`);
  console.log(`  Levels: ${result.levels}`);
  console.log('');
}

/**
 * Main CLI entry point
 */
async function main() {
  const { command, options } = parseArgs();

  try {
    switch (command) {
      case 'health':
        await healthCommand();
        break;
      
      case 'demo':
        await demoCommand();
        break;
      
      case 'transform':
        await transformCommand(options);
        break;
      
      case 'project':
        await projectCommand(options);
        break;
      
      case 'decompose':
        await decomposeCommand(options);
        break;
      
      case 'help':
      default:
        printHelp();
        break;
    }
  } catch (error: any) {
    console.error(`\n❌ Error: ${error.message}\n`);
    if (error.stack && process.env.DEBUG) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

