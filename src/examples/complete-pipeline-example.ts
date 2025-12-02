/**
 * Complete Pipeline Example
 * Demonstrates the full Merkaba-Metatron transformation pipeline
 * 
 * This example shows how to:
 * 1. Transform data through BQF dimensional progression
 * 2. Embed in E8 lattice
 * 3. Project to n-sphere
 * 4. Decompose into Platonic solids
 * 5. Visualize using F4 24-cell
 */

import { MetaverseEngine, MetaverseEngineConfig } from '../integration/metaverse-engine';
import { DataInstance, Dimension } from '../transformers/bqf-transformer';
import { PlatonicSolid } from '../projectors/polytope-decomposer';

/**
 * Example 1: Basic transformation pipeline
 */
export async function example1_BasicPipeline() {
  console.log('=== Example 1: Basic Transformation Pipeline ===\n');

  const engine = new MetaverseEngine({
    eoe: { host: 'localhost', port: 8080 },
    enablePolytopeDecomposition: true,
    defaultPlatonicSolid: 'tetrahedron',
    fractalLevels: 2
  });

  // Check health
  const isHealthy = await engine.health();
  if (!isHealthy) {
    console.warn('⚠️  EOE server not running. Some operations will fail.');
  }

  // Create data instance
  const data: DataInstance = {
    id: 'example-1',
    data: {
      x: 1.0,
      y: 2.0,
      z: 3.0,
      t: 0.5
    },
    metadata: {
      dimension: '3D',
      signature: 'lorentz'
    }
  };

  // Run complete pipeline
  const pipeline = await engine.transformPipeline(data, '4D', true);

  console.log('Transformation Steps:');
  for (const step of pipeline.transformations) {
    console.log(`  ${step.step}. ${step.operation}`);
    console.log(`     Result: ${JSON.stringify(step.result).substring(0, 100)}...`);
  }

  console.log(`\nFinal State:`);
  console.log(`  Dimension: ${pipeline.bqfTransform.dimension}`);
  console.log(`  E8 Point: [${pipeline.e8Embedding.coords.map(c => c.toFixed(3)).join(', ')}]`);
  if (pipeline.nSphereProjection) {
    console.log(`  N-Sphere (${pipeline.nSphereProjection.target.dimension}D): radius=${pipeline.nSphereProjection.target.radius.toFixed(3)}`);
  }
  if (pipeline.polytopeDecomposition) {
    console.log(`  Polytopes: ${pipeline.polytopeDecomposition.totalPolytopes}`);
    console.log(`  Total Vertices: ${pipeline.polytopeDecomposition.totalVertices}`);
  }

  return pipeline;
}

/**
 * Example 2: Dimensional ascent (0D → 7D)
 */
export async function example2_DimensionalAscent() {
  console.log('\n=== Example 2: Dimensional Ascent (0D → 7D) ===\n');

  const engine = new MetaverseEngine();

  const dimensions: Dimension[] = ['0D', '1D', '2D', '3D', '4D', '5D', '6D', '7D'];

  let currentState = await engine.createState({
    id: 'ascent-example',
    data: { value: 1 },
    metadata: { dimension: '0D' }
  }, '0D');

  console.log('Dimensional Progression:');
  for (const dim of dimensions) {
    console.log(`\n${dim}:`);
    console.log(`  E8: [${currentState.e8Point.coords.map(c => c.toFixed(2)).join(', ')}]`);
    
    if (currentState.nSpherePoint) {
      console.log(`  N-Sphere: ${currentState.nSpherePoint.dimension}D, radius=${currentState.nSpherePoint.radius.toFixed(3)}`);
    }

    // Ascent to next dimension
    if (dim !== '7D') {
      const nextDim = dimensions[dimensions.indexOf(dim) + 1];
      currentState = await engine.dimensionalAscent(currentState, nextDim as Dimension);
    }
  }

  return currentState;
}

/**
 * Example 3: Dimensional descent (E8 → E7 → F4)
 */
export async function example3_DimensionalDescent() {
  console.log('\n=== Example 3: Dimensional Descent (E8 → E7 → F4) ===\n');

  const engine = new MetaverseEngine();

  const state = await engine.createState({
    id: 'descent-example',
    data: { x: 1, y: 1, z: 1, t: 0.5 },
    metadata: { dimension: '3D' }
  }, '7D');

  const descent = await engine.dimensionalDescent(state);

  console.log('Exceptional Lie Group Chain:');
  console.log(`  E8 (8D): [${descent.e8.coords.map(c => c.toFixed(3)).join(', ')}]`);
  
  if (descent.e7) {
    console.log(`  E7 (56D): ${descent.e7.dimension}D representation`);
  }
  
  if (descent.f4) {
    console.log(`  F4 (4D, 24-cell): [${descent.f4.f4_coords.map(c => c.toFixed(3)).join(', ')}]`);
    console.log(`    60,000× speedup for visualization!`);
  }

  console.log('\nTransformation Steps:');
  for (const step of descent.transformations) {
    console.log(`  ${step.dimension}: ${JSON.stringify(step.result).substring(0, 80)}...`);
  }

  return descent;
}

/**
 * Example 4: Visualization with F4 24-cell
 */
export async function example4_Visualization() {
  console.log('\n=== Example 4: F4 24-Cell Visualization ===\n');

  const engine = new MetaverseEngine();

  const state = await engine.createState({
    id: 'visualization-example',
    data: { x: 1, y: 2, z: 3, t: 0.5 },
    metadata: { dimension: '3D' }
  }, '4D');

  const visualization = await engine.visualizeState(state);

  console.log('Visualization Data:');
  console.log(`  F4 Projection (4D): [${visualization.f4Projection.f4_coords.map(c => c.toFixed(3)).join(', ')}]`);
  console.log(`  24-Cell Render:`);
  console.log(`    Vertices: ${visualization.cell24Render.vertices}`);
  console.log(`    Edges: ${visualization.cell24Render.edges}`);
  console.log(`    Faces: ${visualization.cell24Render.faces}`);
  
  if (visualization.polytope) {
    console.log(`  Polytope: ${visualization.polytope.type}`);
    console.log(`    Vertices: ${visualization.polytope.vertices.length}`);
    console.log(`    Faces: ${visualization.polytope.faces.length}`);
  }

  return visualization;
}

/**
 * Example 5: All Platonic solids
 */
export async function example5_AllPlatonicSolids() {
  console.log('\n=== Example 5: All Platonic Solids ===\n');

  const engine = new MetaverseEngine();

  const nSpherePoint = {
    dimension: 3,
    coords: [1, 0, 0],
    radius: 1,
    norm_sq: 1
  };

  const solids: PlatonicSolid[] = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron'];

  for (const solid of solids) {
    const state = await engine.createState({
      id: `solid-${solid}`,
      data: { x: 1, y: 0, z: 0 },
      metadata: { dimension: '3D' }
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
    }
  }
}

/**
 * Example 6: Fractal subdivision
 */
export async function example6_FractalSubdivision() {
  console.log('\n=== Example 6: Fractal Subdivision ===\n');

  const engine = new MetaverseEngine({
    fractalLevels: 3
  });

  const state = await engine.createState({
    id: 'fractal-example',
    data: { x: 1, y: 1, z: 1 },
    metadata: { dimension: '3D' }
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
      
      const countChildren = (polytope: typeof state.polytope!): void => {
        if (polytope.children) {
          totalChildren += polytope.children.length;
          for (const child of polytope.children) {
            totalVertices += child.vertices.length;
            countChildren(child);
          }
        }
      };
      
      countChildren(state.polytope);
      
      console.log(`  Total Children: ${totalChildren}`);
      console.log(`  Total Vertices: ${totalVertices}`);
    }
  }
}

/**
 * Run all examples
 */
export async function runAllExamples() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  Merkaba-Metatron Complete Pipeline Examples');
  console.log('═══════════════════════════════════════════════════════════\n');

  try {
    await example1_BasicPipeline();
    await example2_DimensionalAscent();
    await example3_DimensionalDescent();
    await example4_Visualization();
    await example5_AllPlatonicSolids();
    await example6_FractalSubdivision();

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  All examples completed successfully!');
    console.log('═══════════════════════════════════════════════════════════\n');
  } catch (error) {
    console.error('Error running examples:', error);
    throw error;
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  runAllExamples().catch(console.error);
}

