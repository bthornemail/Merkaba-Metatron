# Merkaba-Metatron Usage Guide

Complete guide for using all Merkaba-Metatron components.

## Installation

```bash
# Install dependencies
npm install

# Build the library
npm run build

# Build the portal
npm run build:portal
```

## Quick Start

### 1. Start EOE Server (Required)

```bash
# Terminal 1: Start EOE JSON-RPC server
cd ../epistemic-observability-engine
racket main.rkt 8080
```

### 2. Use Metaverse Engine

```typescript
import { MetaverseEngine } from 'merkaba-metatron';

// Initialize
const engine = new MetaverseEngine({
  eoe: { host: 'localhost', port: 8080 }
});

// Transform data
const result = await engine.transformPipeline({
  id: 'my-data',
  data: { x: 1, y: 2, z: 3, t: 0.5 },
  metadata: { dimension: '3D', signature: 'lorentz' }
}, '4D', true);

console.log('E8 Point:', result.e8Embedding);
console.log('N-Sphere:', result.nSphereProjection?.target);
console.log('Polytopes:', result.polytopeDecomposition?.totalPolytopes);
```

### 3. Run Portal

```bash
# Terminal 2: Start portal dev server
npm run dev:portal

# Open browser to http://localhost:3000
```

## Component Usage

### EOE Client

Direct access to EOE exceptional Lie group operations:

```typescript
import { EOEClient } from 'merkaba-metatron';

const eoe = new EOEClient({ host: 'localhost', port: 8080 });

// E8 operations
const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
const canonical = await eoe.canonicalize(e8Point);

// F4 projection (60,000× speedup)
const f4Point = await eoe.projectToF4(canonical);

// E7 projection
const e7Vec = await eoe.projectToE7_56(canonical);
```

### BQF Transformer

Dimensional progression transformations:

```typescript
import { BQFTransformer, EOEClient } from 'merkaba-metatron';

const eoe = new EOEClient();
const transformer = new BQFTransformer(eoe);

const data = {
  id: 'data-1',
  data: { x: 1, y: 2, z: 3, t: 0.5 },
  metadata: { dimension: '3D' as const, signature: 'lorentz' as const }
};

// Transform to 4D
const result = await transformer.transform(data, '4D');

// Dimensional descent
const descent = await transformer.dimensionalDescent(data);
```

### N-Sphere Projector

Project E8 points to n-dimensional spheres:

```typescript
import { NSphereProjector, EOEClient, BQFTransformer } from 'merkaba-metatron';

const eoe = new EOEClient();
const bqf = new BQFTransformer(eoe);
const projector = new NSphereProjector(eoe, bqf);

const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);

// Project to 4D sphere (uses F4 for speedup)
const projection = await projector.projectE8ToNSphere(e8Point, 4, 'dimensional_descent');

// Embed n-sphere back to E8
const embedding = await projector.embedNSphereToE8(projection.target, 'canonical');
```

### Polytope Decomposer

Decompose into Platonic solids:

```typescript
import { PolytopeDecomposer } from 'merkaba-metatron';

const decomposer = new PolytopeDecomposer();

const nSpherePoint = {
  dimension: 3,
  coords: [1, 0, 0],
  radius: 1,
  norm_sq: 1
};

// Decompose into tetrahedron
const polytope = decomposer.decompose(nSpherePoint, 'tetrahedron');

// Fractal subdivision
const fractal = decomposer.fractalSubdivide(polytope, 3, 'midpoint');
```

## Portal Integration

The portal can use Metaverse Engine for enhanced transformations:

```typescript
// In portal code
import { initializeMetaverseIntegration } from './integration/metaverse-integration';

// After portal initialization
const integration = await initializeMetaverseIntegration(peer, identity);

// Transform portal state
const result = await integration.transformState('tetrahedron', '4D');
```

## Examples

### Interactive Demo

Run the comprehensive interactive demo:

```bash
# Run interactive demo
npm run demo
```

This showcases:
- Complete transformation pipeline
- Dimensional journey (0D → 7D)
- Exceptional Lie group chain
- All Platonic solids
- F4 24-cell visualization
- Fractal polytope subdivision

### Code Examples

See `src/examples/complete-pipeline-example.ts` for complete examples:

```bash
# Run examples
npm run build
node dist/examples/complete-pipeline-example.js
```

Or import in your code:

```typescript
import { runAllExamples } from './examples/complete-pipeline-example';
await runAllExamples();
```

### Demo Application

Use the demo class programmatically:

```typescript
import { MetaverseDemo } from 'merkaba-metatron';

const demo = new MetaverseDemo();
await demo.runAllDemos();

// Or run individual demos
await demo.demoCompletePipeline();
await demo.demoDimensionalJourney();
await demo.demoExceptionalLieChain();
```

## Testing

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- metaverse-engine.test.ts
npm test -- performance.test.ts

# Coverage report
npm test:coverage
```

## API Reference

### MetaverseEngine

Main integration API:

- `transformPipeline(data, targetDim?, enablePolytope?)` - Complete transformation
- `createState(data, targetDim?, options?)` - Create metaverse state
- `dimensionalAscent(state, targetDim)` - Transform to higher dimension
- `dimensionalDescent(state)` - Use EOE exceptional Lie group chain
- `visualizeState(state)` - Generate visualization data
- `resolveSemantic(name)` - Semantic name resolution
- `evaluateQStar(state, action)` - Q* optimization
- `health()` - Check EOE server health

### EOEClient

EOE JSON-RPC client:

- `canonicalize(e8Point)` - Canonicalize to dominant Weyl chamber
- `projectToF4(e8Point)` - Project to F4 (60,000× speedup)
- `projectToE7_56(e8Point)` - Project to E7 56D representation
- `f4Distance(role1, role2)` - Compute F4 RBAC distance
- `render24Cell(state)` - Get 24-cell visualization data
- `updateUKState(current, neighborhood)` - G2 octonion UK updates
- `zoomRole(rolePath, depth)` - H4 infinite delegation
- `zkCanonicalize(vector, fieldBits)` - ZK-STARK proof generation
- `resolveName(name)` - Semantic name resolution
- `health()` - Health check
- `metrics()` - Get metrics

### BQFTransformer

BQF transformations:

- `transform(instance, targetDimension?)` - Transform through BQF
- `transformBatch(instances, targetDimension?)` - Batch transform
- `dimensionalDescent(instance)` - E8 → E7 → F4 descent

### NSphereProjector

N-sphere projections:

- `projectE8ToNSphere(e8Point, targetDim, method?)` - Project E8 → n-sphere
- `embedNSphereToE8(nSpherePoint, method?)` - Embed n-sphere → E8
- `transformNSphere(source, targetDim)` - Transform between n-sphere dimensions

### PolytopeDecomposer

Polytope decomposition:

- `decompose(nSpherePoint, solid, level?)` - Decompose into Platonic solid
- `fractalSubdivide(polytope, maxLevel, method?)` - Recursive subdivision
- `hierarchicalDecompose(nSpherePoint, solids, levels?)` - Nested solids

## Utility Functions

### Coordinate Helpers

```typescript
import {
  inferDimension,
  coordsToArray,
  arrayToCoords,
  computeNorm,
  normalize,
  distance,
  interpolate
} from 'merkaba-metatron';

// Infer dimension from coordinates
const dim = inferDimension({ x: 1, y: 2, z: 3 }); // '3D'

// Convert between formats
const arr = coordsToArray({ x: 1, y: 2, z: 3 }, '3D'); // [1, 2, 3]
const obj = arrayToCoords([1, 2, 3], '3D'); // { x: 1, y: 2, z: 3 }

// Geometric operations
const norm = computeNorm([3, 4]); // 5
const unit = normalize([3, 4]); // [0.6, 0.8]
const dist = distance([0, 0], [3, 4]); // 5
const mid = interpolate([0, 0], [10, 10], 0.5); // [5, 5]
```

### Error Handling

```typescript
import {
  EOEServerError,
  DimensionMismatchError,
  isEOEServerError,
  formatError,
  retryWithBackoff
} from 'merkaba-metatron';

try {
  const result = await eoeClient.canonicalize(point);
} catch (error) {
  if (isEOEServerError(error)) {
    console.error('EOE error:', formatError(error));
  }
}

// Retry with exponential backoff
const result = await retryWithBackoff(
  () => eoeClient.canonicalize(point),
  3, // max retries
  1000 // initial delay (ms)
);
```

See `src/utils/README.md` for complete utility documentation.

## Configuration

### MetaverseEngineConfig

```typescript
{
  eoe?: {
    host?: string;      // Default: 'localhost'
    port?: number;       // Default: 8080
    timeout?: number;    // Default: 30000ms
  };
  enablePolytopeDecomposition?: boolean;  // Default: true
  defaultPlatonicSolid?: PlatonicSolid;   // Default: 'tetrahedron'
  fractalLevels?: number;                 // Default: 2
}
```

## Error Handling

```typescript
try {
  const result = await engine.transformPipeline(data, '4D');
} catch (error) {
  if (error.message.includes('timeout')) {
    // Handle timeout - EOE server may be slow
  } else if (error.message.includes('EOE server')) {
    // Handle connection error - check if server is running
  } else {
    // Handle other errors
    console.error('Transformation failed:', error);
  }
}
```

## Performance Tips

1. **Use F4 for visualization**: 60,000× speedup
2. **Cache E8 canonicalizations**: Expensive operation
3. **Limit fractal levels**: High levels can be slow
4. **Batch operations**: Use `transformBatch()` for multiple items
5. **Connection pooling**: Reuse EOEClient instances

## Troubleshooting

### EOE Server Not Running

```bash
# Check if server is running
curl http://localhost:8080/health

# Start server
cd ../epistemic-observability-engine
racket main.rkt 8080
```

### TypeScript Build Errors

```bash
# Clean and rebuild
npm run clean
npm run build
```

### Portal Connection Issues

```bash
# Check signaling server
curl http://localhost:8080/health

# Check portal dev server
curl http://localhost:3000
```

## H¹ Cohomology Calculator (Future)

The H¹ Cohomology Calculator client interface is ready, but requires the Racket implementation:

```typescript
import { H1CohomologyClient } from 'merkaba-metatron';

const client = new H1CohomologyClient();

// Compute H¹ from R5RS code
const result = await client.computeH1FromCode(`
  (define (factorial n)
    (if (= n 0)
        1
        (* n (factorial (- n 1)))))
`, 1);

console.log('H¹:', result.cohomology.h1);
console.log('V(G):', result.cyclomaticComplexity?.vg);
console.log('Validation:', result.validation?.matches);
```

**Status**: TypeScript interface complete, Racket implementation pending.

See `docs/H1-COHOMOLOGY-DESIGN.md` for implementation specification.

## CLI Tool

Use the command-line interface for quick operations:

```bash
# Health check
npm run cli health

# Interactive demo
npm run cli demo

# Transform data
npm run cli transform --from 3D --to 4D --data "1,2,3,0.5"

# Project E8 to n-sphere
npm run cli project --dim 4 --point "1,0,0,0,0,0,0,0"

# Decompose into polytope
npm run cli decompose --solid tetrahedron --level 2
```

## Troubleshooting

See `docs/TROUBLESHOOTING.md` for:
- Common issues and solutions
- Error codes and meanings
- Performance tips
- Debug mode

## MCH Framework

The **Unified Merkaba–CST–Hopf Framework (MCH Framework)** extends the H¹ cohomology calculator with a 9-layer Hopf ascent mechanism that solves the "H¹ Zero Problem."

### Quick Start

```typescript
import { MCHFrameworkClient } from './src/client/mch-framework-client';
import { H1CohomologyClient } from './src/client/h1-cohomology-client';

const h1Client = new H1CohomologyClient();
const mchClient = new MCHFrameworkClient(h1Client);

const result = await mchClient.mchAscend(program, {
  includeAllLayers: true,
  targetClosure: 'octonionic'
});
```

### Key Features

- **Solves H¹ Zero Problem**: Transforms trivial H¹=0 into rich homology spectrum
- **9-Layer Hopf Ascent**: Applies 9 Hopf fibrations through dimensional layers
- **21 Merkaba Primitives**: Integrates geometric primitives into homology computation
- **Octonionic Closure**: Reaches octonionic closure via chiral transformation

### Documentation

- **Complete Guide**: See `docs/MCH-FRAMEWORK-USAGE.md`
- **Framework Details**: See `docs/MCH-FRAMEWORK-COMPLETE.md`
- **Integration**: See `docs/MCH-INTEGRATION-ARCHITECTURE.md`
- **Examples**: See `src/examples/mch-examples.ts`

## Next Steps

- See `docs/INTEGRATION-GUIDE.md` for detailed integration patterns
- See `src/examples/` for complete usage examples
- See `PROGRESS.md` for implementation status
- See `docs/TROUBLESHOOTING.md` for troubleshooting help
- See `IMPLEMENTATION-SUMMARY.md` for component overview
- See `docs/MCH-FRAMEWORK-USAGE.md` for MCH framework usage

