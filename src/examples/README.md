# Merkaba-Metatron Examples

Complete usage examples demonstrating the full Merkaba-Metatron transformation pipeline.

## Quick Start

```typescript
import { MetaverseEngine } from '../integration/metaverse-engine';

// Create engine
const engine = new MetaverseEngine({
  eoe: { host: 'localhost', port: 8080 }
});

// Transform data through complete pipeline
const pipeline = await engine.transformPipeline({
  id: 'my-data',
  data: { x: 1, y: 2, z: 3, t: 0.5 },
  metadata: { dimension: '3D', signature: 'lorentz' }
}, '4D', true);

console.log('E8 Point:', pipeline.e8Embedding);
console.log('N-Sphere:', pipeline.nSphereProjection?.target);
console.log('Polytopes:', pipeline.polytopeDecomposition?.totalPolytopes);
```

## Examples

### 1. Basic Pipeline (`complete-pipeline-example.ts`)

Demonstrates the complete transformation:
- Data → BQF Transform → E8 Embedding → N-Sphere → Polytope

```typescript
import { example1_BasicPipeline } from './complete-pipeline-example';

const pipeline = await example1_BasicPipeline();
```

### 2. Dimensional Ascent

Shows progression from 0D to 7D:

```typescript
import { example2_DimensionalAscent } from './complete-pipeline-example';

const finalState = await example2_DimensionalAscent();
```

### 3. Dimensional Descent

Uses EOE's exceptional Lie group chain (E8 → E7 → F4):

```typescript
import { example3_DimensionalDescent } from './complete-pipeline-example';

const descent = await example3_DimensionalDescent();
```

### 4. Visualization

F4 24-cell visualization for rendering:

```typescript
import { example4_Visualization } from './complete-pipeline-example';

const viz = await example4_Visualization();
```

### 5. All Platonic Solids

Decomposes into all 5 Platonic solids:

```typescript
import { example5_AllPlatonicSolids } from './complete-pipeline-example';

await example5_AllPlatonicSolids();
```

### 6. Fractal Subdivision

Recursive polytope subdivision:

```typescript
import { example6_FractalSubdivision } from './complete-pipeline-example';

await example6_FractalSubdivision();
```

## Running Examples

```bash
# Run all examples
npm run build
node dist/examples/complete-pipeline-example.js

# Or import in your code
import { runAllExamples } from './examples/complete-pipeline-example';
await runAllExamples();
```

## Requirements

- EOE server running on `localhost:8080` (for full functionality)
- Node.js 18+
- TypeScript 5.3+

## See Also

- `src/integration/metaverse-engine.ts` - Main integration API
- `PROGRESS.md` - Project status and completed components

