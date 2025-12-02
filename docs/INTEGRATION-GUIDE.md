# Integration Guide: Using Merkaba-Metatron Components

This guide demonstrates how to integrate and use all Merkaba-Metatron components together.

## Quick Start

```typescript
import { MetaverseEngine } from 'merkaba-metatron';

// Initialize engine
const engine = new MetaverseEngine({
  eoe: { host: 'localhost', port: 8080 }
});

// Transform data through complete pipeline
const result = await engine.transformPipeline({
  id: 'my-data',
  data: { x: 1, y: 2, z: 3, t: 0.5 },
  metadata: { dimension: '3D', signature: 'lorentz' }
}, '4D', true);
```

## Component Integration Patterns

### Pattern 1: Complete Pipeline

Use `MetaverseEngine` for end-to-end transformations:

```typescript
import { MetaverseEngine } from 'merkaba-metatron';

const engine = new MetaverseEngine();
const pipeline = await engine.transformPipeline(data, '4D', true);

// Access results:
// - pipeline.e8Embedding - E8 lattice point
// - pipeline.nSphereProjection - N-sphere projection
// - pipeline.polytopeDecomposition - Platonic solid structure
```

### Pattern 2: Step-by-Step Control

Use individual components for fine-grained control:

```typescript
import { EOEClient } from 'merkaba-metatron';
import { BQFTransformer } from 'merkaba-metatron';
import { NSphereProjector } from 'merkaba-metatron';
import { PolytopeDecomposer } from 'merkaba-metatron';

const eoe = new EOEClient();
const bqf = new BQFTransformer(eoe);
const projector = new NSphereProjector(eoe, bqf);
const decomposer = new PolytopeDecomposer();

// Step 1: BQF transformation
const transformed = await bqf.transform(data, '4D');

// Step 2: N-sphere projection
const projection = await projector.projectE8ToNSphere(
  transformed.canonical,
  4,
  'dimensional_descent'
);

// Step 3: Polytope decomposition
const polytope = decomposer.decompose(
  projection.target,
  'tetrahedron'
);
```

### Pattern 3: Dimensional Descent

Use EOE's exceptional Lie group chain:

```typescript
const engine = new MetaverseEngine();
const state = await engine.createState(data, '7D');
const descent = await engine.dimensionalDescent(state);

// descent.e8 - E8 (8D, 240 roots)
// descent.e7 - E7 (56D fundamental rep)
// descent.f4 - F4 (4D, 24-cell, 60,000× speedup)
```

### Pattern 4: Visualization Pipeline

Generate visualization data:

```typescript
const engine = new MetaverseEngine();
const state = await engine.createState(data, '4D');
const viz = await engine.visualizeState(state);

// viz.f4Projection - F4 coordinates for rendering
// viz.cell24Render - 24-cell geometry data
// viz.polytope - Platonic solid structure
```

## Integration with Portal

The portal (`portal/`) uses polynomial identity structure:

```typescript
// In portal code
import { polynomialIdentityCommitment } from './core/polynomial-identity';
import { createIdentity } from './crypto/webauthn';

// Create identity with polynomial commitment
const identity = await createIdentity('username');
// identity.polynomialRoot contains the commitment

// State synchronization with polynomial verification
import { MetaversePeer } from './network/webrtc-peer';
const peer = new MetaversePeer();
peer.updateLocalState('tetrahedron', fanoPoint, octonion);
// Automatically includes polynomialCommitment
```

## Integration with EOE Backend

### Starting EOE Server

```bash
# Terminal 1: Start EOE server
cd ../epistemic-observability-engine
racket main.rkt 8080
```

### Using EOE Client

```typescript
import { EOEClient } from 'merkaba-metatron';

const eoe = new EOEClient({ host: 'localhost', port: 8080 });

// Check health
const healthy = await eoe.ping();

// E8 operations
const e8Point = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
const canonical = await eoe.canonicalize(e8Point);

// F4 projection (60,000× speedup)
const f4Point = await eoe.projectToF4(canonical);

// E7 projection
const e7Vec = await eoe.projectToE7_56(canonical);

// Semantic resolution
const resolution = await eoe.resolveName('my-role');
```

## Common Use Cases

### Use Case 1: Data Transformation

Transform data from one dimension to another:

```typescript
const engine = new MetaverseEngine();
const result = await engine.transformPipeline({
  id: 'data-1',
  data: { x: 1, y: 2, z: 3 },
  metadata: { dimension: '3D' }
}, '4D');
```

### Use Case 2: Geometric Visualization

Create visualization-ready data:

```typescript
const engine = new MetaverseEngine();
const state = await engine.createState(data, '4D', {
  enablePolytope: true,
  platonicSolid: 'icosahedron'
});

const viz = await engine.visualizeState(state);
// Use viz.cell24Render and viz.polytope for rendering
```

### Use Case 3: Fractal Structures

Generate fractal polytope structures:

```typescript
import { PolytopeDecomposer } from 'merkaba-metatron';
import { NSphereProjector } from 'merkaba-metatron';

const projector = new NSphereProjector(eoe, bqf);
const decomposer = new PolytopeDecomposer();

const nSphere = await projector.projectE8ToNSphere(e8Point, 3);
const polytope = decomposer.decompose(nSphere.target, 'tetrahedron');
const fractal = decomposer.fractalSubdivide(polytope, 3, 'midpoint');
```

### Use Case 4: Identity Verification

Use polynomial identity for verification:

```typescript
// In portal
import { verifyIdentityCommitment } from './crypto/webauthn';

const isValid = verifyIdentityCommitment(
  identity,
  data,
  proofPath
);
```

## Error Handling

```typescript
try {
  const result = await engine.transformPipeline(data, '4D');
} catch (error) {
  if (error.message.includes('timeout')) {
    // Handle timeout
  } else if (error.message.includes('EOE server')) {
    // Handle EOE connection error
  } else {
    // Handle other errors
  }
}
```

## Performance Considerations

1. **F4 Projection**: Use for visualization (60,000× speedup)
2. **Batch Operations**: Use `transformBatch()` for multiple items
3. **Caching**: Cache E8 canonicalizations when possible
4. **Polytope Levels**: Limit fractal levels for performance

## Testing

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- metaverse-engine.test.ts

# Run examples
npm run test:examples
```

## Next Steps

- See `src/examples/complete-pipeline-example.ts` for complete examples
- See `PROGRESS.md` for implementation status
- See `IMPLEMENTATION-SUMMARY.md` for component overview

