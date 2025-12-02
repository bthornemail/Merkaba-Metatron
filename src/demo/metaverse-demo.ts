/**
 * Metaverse Demo Application
 * 
 * Interactive demonstration of all Merkaba-Metatron components
 * Shows complete transformation pipeline with visualization
 */

import { MetaverseEngine } from '../integration/metaverse-engine';
import { DataInstance, Dimension } from '../transformers/bqf-transformer';
import { PlatonicSolid } from '../projectors/polytope-decomposer';

/**
 * Demo Application
 * 
 * Provides interactive demonstrations of:
 * - Dimensional transformations
 * - N-sphere projections
 * - Polytope decomposition
 * - Visualization generation
 */
export class MetaverseDemo {
  private engine: MetaverseEngine;
  private demoHistory: Array<{
    timestamp: number;
    operation: string;
    result: any;
  }> = [];

  constructor(eoeUrl: string = 'http://localhost:8080') {
    this.engine = new MetaverseEngine({
      eoe: { host: 'localhost', port: 8080 },
      enablePolytopeDecomposition: true,
      defaultPlatonicSolid: 'tetrahedron',
      fractalLevels: 2
    });
  }

  /**
   * Demo 1: Complete Transformation Pipeline
   */
  async demoCompletePipeline(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 1: Complete Transformation Pipeline');
    console.log('═══════════════════════════════════════════════════════════\n');

    const data: DataInstance = {
      id: 'demo-1',
      data: { x: 1, y: 2, z: 3, t: 0.5 },
      metadata: { dimension: '3D' as const, signature: 'lorentz' as const }
    };

    console.log('Input Data:', data.data);
    console.log('Target Dimension: 4D\n');

    const pipeline = await this.engine.transformPipeline(data, '4D', true);

    console.log('Transformation Steps:');
    pipeline.transformations.forEach(step => {
      console.log(`  ${step.step}. ${step.operation}`);
    });

    console.log('\nResults:');
    console.log(`  E8 Point: [${pipeline.e8Embedding.coords.map(c => c.toFixed(3)).join(', ')}]`);
    console.log(`  E8 Norm²: ${pipeline.e8Embedding.norm_sq.toFixed(3)}`);
    
    if (pipeline.nSphereProjection) {
      console.log(`  N-Sphere (${pipeline.nSphereProjection.target.dimension}D):`);
      console.log(`    Coords: [${pipeline.nSphereProjection.target.coords.map(c => c.toFixed(3)).join(', ')}]`);
      console.log(`    Radius: ${pipeline.nSphereProjection.target.radius.toFixed(3)}`);
    }

    if (pipeline.polytopeDecomposition) {
      console.log(`  Polytope Decomposition:`);
      console.log(`    Type: ${pipeline.polytopeDecomposition.root.type}`);
      console.log(`    Total Polytopes: ${pipeline.polytopeDecomposition.totalPolytopes}`);
      console.log(`    Total Vertices: ${pipeline.polytopeDecomposition.totalVertices}`);
      console.log(`    Levels: ${pipeline.polytopeDecomposition.levels}`);
    }

    this.recordDemo('Complete Pipeline', pipeline);
  }

  /**
   * Demo 2: Dimensional Journey (0D → 7D)
   */
  async demoDimensionalJourney(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 2: Dimensional Journey (0D → 7D)');
    console.log('═══════════════════════════════════════════════════════════\n');

    const dimensions: Dimension[] = ['0D', '1D', '2D', '3D', '4D', '5D', '6D', '7D'];
    let currentState = await this.engine.createState({
      id: 'journey',
      data: { value: 1 },
      metadata: { dimension: '0D' as const }
    }, '0D');

    console.log('Starting at 0D (Point)...\n');

    for (const dim of dimensions) {
      console.log(`${dim}:`);
      console.log(`  E8: [${currentState.e8Point.coords.map(c => c.toFixed(2)).join(', ')}]`);
      console.log(`  Norm²: ${currentState.e8Point.norm_sq.toFixed(3)}`);
      
      if (currentState.nSpherePoint) {
        console.log(`  N-Sphere: ${currentState.nSpherePoint.dimension}D, radius=${currentState.nSpherePoint.radius.toFixed(3)}`);
      }

      // Ascent to next dimension
      if (dim !== '7D') {
        const nextDim = dimensions[dimensions.indexOf(dim) + 1];
        currentState = await this.engine.dimensionalAscent(currentState, nextDim as Dimension);
        console.log(`  → Ascending to ${nextDim}...\n`);
      }
    }

    this.recordDemo('Dimensional Journey', { finalState: currentState });
  }

  /**
   * Demo 3: Exceptional Lie Group Chain
   */
  async demoExceptionalLieChain(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 3: Exceptional Lie Group Chain (E8 → E7 → F4)');
    console.log('═══════════════════════════════════════════════════════════\n');

    const state = await this.engine.createState({
      id: 'lie-chain',
      data: { x: 1, y: 1, z: 1, t: 0.5 },
      metadata: { dimension: '3D' as const }
    }, '7D');

    const descent = await this.engine.dimensionalDescent(state);

    console.log('Exceptional Lie Group Descent:');
    console.log(`  E8 (8D, 240 roots):`);
    console.log(`    Coords: [${descent.e8.coords.map(c => c.toFixed(3)).join(', ')}]`);
    console.log(`    Norm²: ${descent.e8.norm_sq.toFixed(3)}`);

    if (descent.e7) {
      console.log(`  E7 (56D fundamental rep):`);
      console.log(`    Dimension: ${descent.e7.dimension || '56D'}`);
      console.log(`    Models: 3 generations + Higgs`);
    }

    if (descent.f4) {
      console.log(`  F4 (4D, 24-cell):`);
      console.log(`    Coords: [${descent.f4.f4_coords.map(c => c.toFixed(3)).join(', ')}]`);
      console.log(`    Norm²: ${descent.f4.norm_sq.toFixed(3)}`);
      console.log(`    ⚡ 60,000× speedup for visualization!`);
    }

    console.log('\nTransformation Steps:');
    descent.transformations.forEach(step => {
      console.log(`  ${step.dimension}: ${JSON.stringify(step.result).substring(0, 60)}...`);
    });

    this.recordDemo('Exceptional Lie Chain', descent);
  }

  /**
   * Demo 4: All Platonic Solids
   */
  async demoAllPlatonicSolids(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 4: All Platonic Solids Decomposition');
    console.log('═══════════════════════════════════════════════════════════\n');

    const solids: PlatonicSolid[] = [
      'tetrahedron',
      'cube',
      'octahedron',
      'dodecahedron',
      'icosahedron'
    ];

    const nSpherePoint = {
      dimension: 3,
      coords: [1, 0, 0],
      radius: 1,
      norm_sq: 1
    };

    for (const solid of solids) {
      const state = await this.engine.createState({
        id: `solid-${solid}`,
        data: { x: 1, y: 0, z: 0 },
        metadata: { dimension: '3D' as const }
      }, '3D', {
        enablePolytope: true,
        platonicSolid: solid
      });

      if (state.polytope) {
        console.log(`${solid}:`);
        console.log(`  Vertices: ${state.polytope.vertices.length}`);
        console.log(`  Edges: ${state.polytope.edges.length}`);
        console.log(`  Faces: ${state.polytope.faces.length}`);
        console.log(`  Radius: ${state.polytope.radius.toFixed(3)}`);
        console.log(`  Center: [${state.polytope.center.map(c => c.toFixed(3)).join(', ')}]`);
        console.log('');
      }
    }

    this.recordDemo('All Platonic Solids', { solids });
  }

  /**
   * Demo 5: Visualization Pipeline
   */
  async demoVisualization(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 5: F4 24-Cell Visualization');
    console.log('═══════════════════════════════════════════════════════════\n');

    const state = await this.engine.createState({
      id: 'viz-demo',
      data: { x: 1, y: 2, z: 3, t: 0.5 },
      metadata: { dimension: '3D' as const }
    }, '4D');

    const visualization = await this.engine.visualizeState(state);

    console.log('Visualization Data:');
    console.log(`  F4 Projection (4D):`);
    console.log(`    Coords: [${visualization.f4Projection.f4_coords.map(c => c.toFixed(3)).join(', ')}]`);
    console.log(`    Norm²: ${visualization.f4Projection.norm_sq.toFixed(3)}`);
    
    console.log(`  24-Cell Render:`);
    console.log(`    Vertices: ${visualization.cell24Render.vertices}`);
    console.log(`    Edges: ${visualization.cell24Render.edges}`);
    console.log(`    Faces: ${visualization.cell24Render.faces}`);
    console.log(`    Cells: ${visualization.cell24Render.cells || 'N/A'}`);

    if (visualization.polytope) {
      console.log(`  Polytope: ${visualization.polytope.type}`);
      console.log(`    Vertices: ${visualization.polytope.vertices.length}`);
    }

    this.recordDemo('Visualization', visualization);
  }

  /**
   * Demo 6: Fractal Subdivision
   */
  async demoFractalSubdivision(): Promise<void> {
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Demo 6: Fractal Polytope Subdivision');
    console.log('═══════════════════════════════════════════════════════════\n');

    const state = await this.engine.createState({
      id: 'fractal-demo',
      data: { x: 1, y: 1, z: 1 },
      metadata: { dimension: '3D' as const }
    }, '3D', {
      enablePolytope: true,
      platonicSolid: 'tetrahedron'
    });

    if (state.polytope) {
      console.log('Fractal Subdivision Levels:');
      console.log(`  Level 0: ${state.polytope.vertices.length} vertices`);
      
      if (state.polytope.children) {
        let totalChildren = 0;
        let totalVertices = state.polytope.vertices.length;
        let maxLevel = 0;

        const countChildren = (polytope: typeof state.polytope!, level: number = 0): void => {
          maxLevel = Math.max(maxLevel, level);
          if (polytope.children) {
            totalChildren += polytope.children.length;
            for (const child of polytope.children) {
              totalVertices += child.vertices.length;
              countChildren(child, level + 1);
            }
          }
        };
        
        countChildren(state.polytope);
        
        console.log(`  Total Children: ${totalChildren}`);
        console.log(`  Total Vertices: ${totalVertices}`);
        console.log(`  Max Level: ${maxLevel}`);
        console.log(`  Fractal Structure: ${totalChildren > 0 ? 'Active' : 'Single Level'}`);
      }
    }

    this.recordDemo('Fractal Subdivision', { state });
  }

  /**
   * Run all demos
   */
  async runAllDemos(): Promise<void> {
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  MERKABA-METATRON INTERACTIVE DEMO');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('\nThis demo showcases all Merkaba-Metatron components:\n');
    console.log('  • Complete transformation pipeline');
    console.log('  • Dimensional progression (0D → 7D)');
    console.log('  • Exceptional Lie group chain');
    console.log('  • Platonic solid decomposition');
    console.log('  • F4 24-cell visualization');
    console.log('  • Fractal polytope subdivision');
    console.log('\n═══════════════════════════════════════════════════════════\n');

    // Check EOE server
    const isHealthy = await this.engine.health();
    if (!isHealthy) {
      console.warn('⚠️  EOE server not running on localhost:8080');
      console.warn('   Some demos may not work correctly.');
      console.warn('   Start server with: cd ../epistemic-observability-engine && racket main.rkt 8080\n');
    }

    try {
      await this.demoCompletePipeline();
      await this.demoDimensionalJourney();
      await this.demoExceptionalLieChain();
      await this.demoAllPlatonicSolids();
      await this.demoVisualization();
      await this.demoFractalSubdivision();

      console.log('\n═══════════════════════════════════════════════════════════');
      console.log('  All demos completed successfully!');
      console.log('═══════════════════════════════════════════════════════════\n');

      this.printDemoHistory();
    } catch (error) {
      console.error('\n❌ Error running demos:', error);
      throw error;
    }
  }

  /**
   * Record demo execution
   */
  private recordDemo(operation: string, result: any): void {
    this.demoHistory.push({
      timestamp: Date.now(),
      operation,
      result
    });
  }

  /**
   * Print demo history
   */
  private printDemoHistory(): void {
    console.log('Demo History:');
    this.demoHistory.forEach((demo, i) => {
      const time = new Date(demo.timestamp).toLocaleTimeString();
      console.log(`  ${i + 1}. [${time}] ${demo.operation}`);
    });
  }
}

/**
 * Run demos if executed directly
 */
if (require.main === module) {
  const demo = new MetaverseDemo();
  demo.runAllDemos().catch(console.error);
}

