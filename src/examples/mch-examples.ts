/**
 * MCH Framework Examples
 * 
 * Example programs demonstrating the Unified Merkaba–CST–Hopf Framework
 */

import { MCHFrameworkClient } from '../client/mch-framework-client';
import { H1CohomologyClient } from '../client/h1-cohomology-client';
import { MerkabaPrimitive } from '../types/mch-types';

/**
 * Example 1: Simple Factorial
 * 
 * Demonstrates H¹ Zero Problem solution:
 * - Base H¹ = 0 (sparse topology)
 * - After MCH ascent: H¹ > 0
 */
export async function exampleFactorial() {
  console.log('=== Example 1: Factorial ===\n');

  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  const program = `
    (define (factorial n)
      (if (= n 0)
          1
          (* n (factorial (- n 1)))))
  `;

  // Compute base H¹
  const baseResult = await h1Client.computeH1FromCode(program);
  console.log('Base H¹:', baseResult.cohomology.h1);
  console.log('Base β₁:', baseResult.cohomology.beta1);

  // Perform MCH ascent
  const mchResult = await mchClient.mchAscend(program, {
    includeAllLayers: true,
    targetClosure: 'octonionic',
    verbose: true
  });

  console.log('\nAfter MCH Ascent:');
  console.log('Lifted H¹:', mchResult.liftedH1);
  console.log('Closure Level:', mchResult.closureLevel);
  console.log('Octonionic Closure:', mchResult.octonionicClosure);
  console.log('Betti Numbers:', mchResult.liftedBettiNumbers);
  console.log('Primitives Applied:', mchResult.merkabaPrimitives.length);
}

/**
 * Example 2: Mutual Recursion
 * 
 * Demonstrates multiple cycles and octonionic closure:
 * - Multiple recursive calls create multiple cycles
 * - Reaches full octonionic closure at layer 9
 */
export async function exampleMutualRecursion() {
  console.log('\n=== Example 2: Mutual Recursion ===\n');

  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  const program = `
    (define (mutual-a x y)
      (if (> x 0)
          (mutual-b (- x 1) y)
          (if (> y 0)
              (mutual-a x (- y 1))
              y)))
    
    (define (mutual-b x y)
      (if (> y 0)
          (mutual-a x (- y 1))
          (if (> x 0)
              (mutual-b (- x 1) y)
              x)))
  `;

  const mchResult = await mchClient.mchAscend(program, {
    includeAllLayers: true,
    targetClosure: 'octonionic',
    includeChiral: true
  });

  console.log('Base H¹:', mchResult.baseH1);
  console.log('Lifted H¹:', mchResult.liftedH1);
  console.log('Closure Level:', mchResult.closureLevel);
  console.log('Octonionic Closure:', mchResult.octonionicClosure);
  
  console.log('\nBetti Numbers:');
  console.log('  β₀:', mchResult.liftedBettiNumbers.beta0);
  console.log('  β₁:', mchResult.liftedBettiNumbers.beta1);
  console.log('  β₂:', mchResult.liftedBettiNumbers.beta2);
  console.log('  β₃:', mchResult.liftedBettiNumbers.beta3);
  console.log('  β₄:', mchResult.liftedBettiNumbers.beta4);
  console.log('  β₅:', mchResult.liftedBettiNumbers.beta5);
  console.log('  β₆:', mchResult.liftedBettiNumbers.beta6);
  console.log('  β₇:', mchResult.liftedBettiNumbers.beta7);

  if (mchResult.chiralTransformation) {
    console.log('\nChiral Transformation:');
    console.log('  β₁ → β₃:', mchResult.chiralTransformation.bettiShift.beta1ToBeta3);
    console.log('  β₁ → β₇:', mchResult.chiralTransformation.bettiShift.beta1ToBeta7);
  }
}

/**
 * Example 3: Complex Program with Nested Scopes
 * 
 * Demonstrates layer-by-layer progression:
 * - Shows how Betti numbers change at each layer
 * - Visualizes dimensional ascent
 */
export async function exampleComplexProgram() {
  console.log('\n=== Example 3: Complex Program ===\n');

  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  const program = `
    (define (complex-function x y z)
      (define (inner-helper a)
        (if (> a 0)
            (inner-helper (- a 1))
            a))
      (if (> x 0)
          (complex-function (- x 1) y z)
          (if (> y 0)
              (complex-function x (- y 1) z)
              (if (> z 0)
                  (complex-function x y (- z 1))
                  (inner-helper (+ x y z))))))
  `;

  const mchResult = await mchClient.mchAscend(program, {
    includeAllLayers: true,
    targetClosure: 'octonionic'
  });

  console.log('Layer-by-Layer Progression:');
  console.log('─────────────────────────────');
  
  for (const layer of mchResult.layers) {
    console.log(`\nLayer ${layer.layer}: ${layer.primitive}`);
    console.log(`  Betti Numbers:`, layer.bettiNumbers);
    console.log(`  Change:`, layer.homologyChange);
  }

  console.log('\nFinal Result:');
  console.log('  Base H¹:', mchResult.baseH1);
  console.log('  Lifted H¹:', mchResult.liftedH1);
  console.log('  Closure Level:', mchResult.closureLevel);
  console.log('  Total Layers:', mchResult.layers.length);
}

/**
 * Example 4: Visualization of Betti Number Progression
 * 
 * Shows how Betti numbers evolve through the 9 layers
 */
export async function exampleBettiProgression() {
  console.log('\n=== Example 4: Betti Number Progression ===\n');

  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  const program = `
    (define (progression-test n)
      (if (> n 0)
          (progression-test (- n 1))
          n))
  `;

  const mchResult = await mchClient.mchAscend(program, {
    includeAllLayers: true
  });

  console.log('Betti Number Progression:');
  console.log('──────────────────────────');
  console.log('Layer | β₀ | β₁ | β₂ | β₃ | β₄ | β₅ | β₆ | β₇');
  console.log('──────┼────┼────┼────┼────┼────┼────┼────┼────');

  // Group by layer
  const layersByNumber = new Map<number, typeof mchResult.layers>();
  for (const layer of mchResult.layers) {
    if (!layersByNumber.has(layer.layer)) {
      layersByNumber.set(layer.layer, []);
    }
    layersByNumber.get(layer.layer)!.push(layer);
  }

  for (let layerNum = 0; layerNum <= 9; layerNum++) {
    const layers = layersByNumber.get(layerNum) || [];
    if (layers.length > 0) {
      const lastLayer = layers[layers.length - 1];
      const b = lastLayer.bettiNumbers;
      console.log(
        `  ${layerNum}   | ${b.beta0}  | ${b.beta1}  | ${b.beta2}  | ${b.beta3}  | ${b.beta4}  | ${b.beta5}  | ${b.beta6}  | ${b.beta7}`
      );
    }
  }
}

/**
 * Example 5: H¹ Zero Problem Solution
 * 
 * Demonstrates the core innovation: solving H¹ = 0
 */
export async function exampleH1ZeroProblem() {
  console.log('\n=== Example 5: H¹ Zero Problem Solution ===\n');

  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  // Simple program with H¹ = 0
  const program = `
    (define (simple x) x)
  `;

  // Compute base H¹
  const baseResult = await h1Client.computeH1FromCode(program);
  console.log('Problem: Base H¹ =', baseResult.cohomology.h1);
  console.log('  → 96.8% of programs have H¹ = 0 (sparse topology)');

  // Apply MCH ascent
  const mchResult = await mchClient.mchAscend(program, {
    includeAllLayers: true,
    targetClosure: 'octonionic'
  });

  console.log('\nSolution: After MCH Ascent');
  console.log('  Lifted H¹ =', mchResult.liftedH1);
  console.log('  → Hopf lifts introduce cycles "at infinity"');
  console.log('  → Merkaba primitives add structure');
  console.log('  → Octonionic closure provides dimensional ascent');

  console.log('\nBetti Numbers:');
  console.log('  β₀:', mchResult.liftedBettiNumbers.beta0);
  console.log('  β₁:', mchResult.liftedBettiNumbers.beta1);
  console.log('  β₃:', mchResult.liftedBettiNumbers.beta3);
  console.log('  β₇:', mchResult.liftedBettiNumbers.beta7);
}

/**
 * Run all examples
 */
export async function runAllExamples() {
  try {
    await exampleFactorial();
    await exampleMutualRecursion();
    await exampleComplexProgram();
    await exampleBettiProgression();
    await exampleH1ZeroProblem();
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Export for use in CLI or other entry points
if (require.main === module) {
  runAllExamples().catch(console.error);
}

