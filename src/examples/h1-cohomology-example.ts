/**
 * H¹ Cohomology Calculator Examples
 * 
 * Demonstrates the H¹ cohomology calculator API (when Racket implementation is available).
 * 
 * Note: These examples will work once the Racket H¹ calculator is implemented
 * in epistemic-observability-engine/substrate-cohomology/
 */

import { H1CohomologyClient } from '../client/h1-cohomology-client';

/**
 * Example 1: Simple function (no loops)
 */
async function example1_SimpleFunction() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Example 1: Simple Function (No Loops)');
  console.log('═══════════════════════════════════════════════════════════\n');

  const client = new H1CohomologyClient();
  
  const code = `
    (define (square x)
      (* x x))
  `;

  const result = await client.computeH1FromCode(code, 1);

  console.log('Code:', code.trim());
  console.log('\nResults:');
  console.log(`  Bindings: ${result.bindingAlgebra.bindings.length}`);
  console.log(`  Open Sets: ${result.scopeTopology.openSets.length}`);
  console.log(`  Simplices: ${result.cechComplex.simplices.length}`);
  console.log(`  H¹: ${result.cohomology.h1}`);
  console.log(`  V(G): ${result.cyclomaticComplexity?.vg}`);
  console.log(`  Expected: ${result.validation?.expected}`);
  console.log(`  Matches: ${result.validation?.matches}`);
  
  // Expected: H¹ = 0 (no loops in scope graph)
}

/**
 * Example 2: Recursive function (single loop)
 */
async function example2_RecursiveFunction() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Example 2: Recursive Function (Single Loop)');
  console.log('═══════════════════════════════════════════════════════════\n');

  const client = new H1CohomologyClient();
  
  const code = `
    (define (factorial n)
      (if (= n 0)
          1
          (* n (factorial (- n 1)))))
  `;

  const result = await client.computeH1FromCode(code, 1);

  console.log('Code:', code.trim());
  console.log('\nResults:');
  console.log(`  H¹: ${result.cohomology.h1}`);
  console.log(`  V(G): ${result.cyclomaticComplexity?.vg}`);
  console.log(`  Expected: ${result.validation?.expected}`);
  console.log(`  Matches: ${result.validation?.matches}`);
  
  // Expected: H¹ = V(G) - k = 1 - 1 = 0 (single recursive call, but no scope loop)
}

/**
 * Example 3: Nested loops
 */
async function example3_NestedLoops() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Example 3: Nested Loops');
  console.log('═══════════════════════════════════════════════════════════\n');

  const client = new H1CohomologyClient();
  
  const code = `
    (define (nested-loops x y)
      (if (> x 0)
          (if (> y 0)
              (nested-loops (- x 1) (- y 1))
              (nested-loops (- x 1) y))
          y))
  `;

  const result = await client.computeH1FromCode(code, 1);

  console.log('Code:', code.trim());
  console.log('\nResults:');
  console.log(`  H¹: ${result.cohomology.h1}`);
  console.log(`  V(G): ${result.cyclomaticComplexity?.vg}`);
  console.log(`  Expected: ${result.validation?.expected}`);
  console.log(`  Matches: ${result.validation?.matches}`);
  
  // Expected: H¹ = V(G) - k (multiple control flow paths)
}

/**
 * Example 4: Let bindings (scope topology)
 */
async function example4_LetBindings() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Example 4: Let Bindings (Scope Topology)');
  console.log('═══════════════════════════════════════════════════════════\n');

  const client = new H1CohomologyClient();
  
  const code = `
    (define (example x)
      (let ((a (* x 2))
            (b (+ x 1)))
        (let ((c (+ a b)))
          (* c x))))
  `;

  const result = await client.computeH1FromCode(code);

  console.log('Code:', code.trim());
  console.log('\nScope Topology:');
  console.log(`  Bindings: ${result.bindingAlgebra.bindings.length}`);
  console.log(`  Open Sets: ${result.scopeTopology.openSets.length}`);
  console.log(`  Intersections: ${result.scopeTopology.intersections.length}`);
  console.log(`  Čech Simplices: ${result.cechComplex.simplices.length}`);
  console.log(`  H¹: ${result.cohomology.h1}`);
}

/**
 * Example 5: Complex program
 */
async function example5_ComplexProgram() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('  Example 5: Complex Program');
  console.log('═══════════════════════════════════════════════════════════\n');

  const client = new H1CohomologyClient();
  
  const code = `
    (define (map f lst)
      (if (null? lst)
          '()
          (cons (f (car lst))
                (map f (cdr lst)))))
    
    (define (filter pred lst)
      (if (null? lst)
          '()
          (if (pred (car lst))
              (cons (car lst) (filter pred (cdr lst)))
              (filter pred (cdr lst)))))
    
    (define (compose f g)
      (lambda (x) (f (g x))))
  `;

  const result = await client.computeH1FromCode(code, 1);

  console.log('Code:', code.trim().substring(0, 100) + '...');
  console.log('\nResults:');
  console.log(`  Bindings: ${result.bindingAlgebra.bindings.length}`);
  console.log(`  H¹: ${result.cohomology.h1}`);
  console.log(`  V(G): ${result.cyclomaticComplexity?.vg}`);
  console.log(`  Validation: ${result.validation?.matches ? '✓' : '✗'}`);
}

/**
 * Run all examples
 */
export async function runAllH1Examples() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  H¹ COHOMOLOGY CALCULATOR EXAMPLES');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('\nNote: These examples require the Racket H¹ calculator');
  console.log('      to be implemented in EOE.\n');

  const client = new H1CohomologyClient();
  const isHealthy = await client.health();

  if (!isHealthy) {
    console.warn('⚠️  H¹ calculator server not running');
    console.warn('   These examples will fail until the Racket');
    console.warn('   implementation is complete.\n');
  }

  try {
    await example1_SimpleFunction();
    await example2_RecursiveFunction();
    await example3_NestedLoops();
    await example4_LetBindings();
    await example5_ComplexProgram();

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  All examples completed!');
    console.log('═══════════════════════════════════════════════════════════\n');
  } catch (error: any) {
    if (error.message.includes('timeout') || error.message.includes('fetch')) {
      console.error('\n❌ H¹ calculator server not available');
      console.error('   Implement the Racket calculator first.');
    } else {
      console.error('\n❌ Error:', error.message);
    }
  }
}

/**
 * Run if executed directly
 */
if (require.main === module) {
  runAllH1Examples().catch(console.error);
}

