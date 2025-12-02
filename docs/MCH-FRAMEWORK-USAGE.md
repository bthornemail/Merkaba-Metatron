# MCH Framework Usage Guide

## Quick Start

### Installation

The MCH framework is part of the Merkaba-Metatron project. Ensure you have:

1. **EOE Server Running**: The Racket server must be running
   ```bash
   cd ../epistemic-observability-engine
   racket main.rkt 8080
   ```

2. **TypeScript Dependencies**: Install npm packages
   ```bash
   npm install
   ```

### Basic Usage

```typescript
import { MCHFrameworkClient } from './src/client/mch-framework-client';
import { H1CohomologyClient } from './src/client/h1-cohomology-client';

// Create clients
const h1Client = new H1CohomologyClient();
const mchClient = new MCHFrameworkClient(h1Client);

// Perform MCH ascent
const program = `
  (define (factorial n)
    (if (= n 0)
        1
        (* n (factorial (- n 1)))))
`;

const result = await mchClient.mchAscend(program, {
  includeAllLayers: true,
  targetClosure: 'octonionic',
  includeChiral: true
});

console.log('Base H¹:', result.baseH1);
console.log('Lifted H¹:', result.liftedH1);
console.log('Betti Numbers:', result.liftedBettiNumbers);
```

## API Reference

### MCHFrameworkClient

#### Constructor

```typescript
new MCHFrameworkClient(
  h1Client: H1CohomologyClient,
  config?: { host?: string; port?: number; timeout?: number }
)
```

Creates a new MCH framework client that extends the H¹ cohomology client.

#### Methods

##### `mchAscend(program, options?)`

Perform full 9-layer MCH ascent.

**Parameters**:
- `program: string | any[]` - R5RS Scheme program
- `options?: MCHOptions` - Ascent options

**Returns**: `Promise<MCHResult>`

**Options**:
```typescript
interface MCHOptions {
  includeAllLayers?: boolean;      // Include all 9 layers (default: true)
  targetClosure?: 'octonionic' | 'partial';  // Target closure level
  includeChiral?: boolean;         // Include chiral transformation (default: true)
  verbose?: boolean;                // Verbose output (default: false)
}
```

**Example**:
```typescript
const result = await mchClient.mchAscend(program, {
  includeAllLayers: true,
  targetClosure: 'octonionic',
  includeChiral: true,
  verbose: true
});
```

##### `applyHopfLift(complex, layer, primitive?)`

Apply a single Hopf lift to a chain complex.

**Parameters**:
- `complex: ChainComplex` - Chain complex to lift
- `layer: number` - Layer number (0-9)
- `primitive?: MerkabaPrimitive` - Optional Merkaba primitive

**Returns**: `Promise<HopfLiftResult>`

**Example**:
```typescript
const baseResult = await h1Client.computeH1FromCode(program);
const liftResult = await mchClient.applyHopfLift(
  baseResult.chainComplex,
  3,  // Layer 3 (Platonic)
  MerkabaPrimitive.TETRAHEDRON
);
```

##### `addMerkabaPrimitive(complex, primitive)`

Add a Merkaba primitive to the chain complex.

**Parameters**:
- `complex: ChainComplex` - Chain complex
- `primitive: MerkabaPrimitive` - Merkaba primitive to add

**Returns**: `Promise<ChainComplex>`

**Example**:
```typescript
const result = await mchClient.addMerkabaPrimitive(
  baseResult.chainComplex,
  MerkabaPrimitive.CUBE
);
```

##### `computeOctonionicClosure(complex)`

Compute octonionic closure (final chiral transformation).

**Parameters**:
- `complex: ChainComplex` - Chain complex

**Returns**: `Promise<OctonionicClosure>`

**Example**:
```typescript
const closure = await mchClient.computeOctonionicClosure(
  baseResult.chainComplex
);

console.log('Reached:', closure.reached);
console.log('G₂ Symmetry:', closure.g2Symmetry);
console.log('Betti Numbers:', closure.bettiNumbers);
```

## Examples

### Example 1: Solving H¹ Zero Problem

```typescript
const program = `(define (simple x) x)`;

// Base H¹ is often 0
const baseResult = await h1Client.computeH1FromCode(program);
console.log('Base H¹:', baseResult.cohomology.h1);  // 0

// MCH ascent solves it
const mchResult = await mchClient.mchAscend(program);
console.log('Lifted H¹:', mchResult.liftedH1);  // > 0
```

### Example 2: Layer-by-Layer Progression

```typescript
const result = await mchClient.mchAscend(program, {
  includeAllLayers: true
});

// Track progression through layers
for (const layer of result.layers) {
  console.log(`Layer ${layer.layer}: ${layer.primitive}`);
  console.log(`  Betti Numbers:`, layer.bettiNumbers);
  console.log(`  Change:`, layer.homologyChange);
}
```

### Example 3: Octonionic Closure

```typescript
const result = await mchClient.mchAscend(program, {
  targetClosure: 'octonionic',
  includeChiral: true
});

if (result.octonionicClosure) {
  console.log('Reached octonionic closure!');
  console.log('β₃:', result.liftedBettiNumbers.beta3);
  console.log('β₇:', result.liftedBettiNumbers.beta7);
  
  if (result.chiralTransformation) {
    console.log('Chiral transformation applied');
  }
}
```

## Integration with Existing H¹ Calculator

The MCH framework **extends** the existing H¹ calculator without breaking changes:

```typescript
// Existing H¹ API still works
const h1Result = await h1Client.computeH1FromCode(program);
console.log('H¹:', h1Result.cohomology.h1);

// MCH extends it
const mchResult = await mchClient.mchAscend(program);
console.log('Base H¹:', mchResult.baseH1);  // Same as above
console.log('Lifted H¹:', mchResult.liftedH1);  // Enhanced
```

## Understanding the Results

### MCHResult Structure

```typescript
interface MCHResult {
  // Base computation
  baseH1: number;                    // Original H¹ (often 0)
  baseBettiNumbers: BettiNumbers;   // Base Betti numbers
  
  // After MCH ascent
  liftedH1: number;                  // H¹ after Hopf lifts
  liftedBettiNumbers: BettiNumbers;  // Betti numbers after ascent
  
  // Ascent metadata
  closureLevel: number;              // 0-9 (ascent level reached)
  octonionicClosure: boolean;        // Reached octonionic closure?
  merkabaPrimitives: MerkabaPrimitive[];  // Primitives applied
  
  // Layer-by-layer results
  layers: HopfLayerResult[];         // Results for each layer
  
  // Chiral transformation (layer 9)
  chiralTransformation?: ChiralTransformation;
}
```

### Betti Numbers

Betti numbers measure "holes" in different dimensions:

- **β₀**: Connected components (usually 1)
- **β₁**: 1-cycles (loops) - this is H¹
- **β₂**: 2-cycles (voids)
- **β₃**: 3-cycles
- **β₇**: 7-cycles (octonionic)

### Closure Levels

- **0-2**: Euclidean primitives (point, line, plane)
- **3-7**: Platonic solids (tetrahedron, cube, octahedron, dodecahedron, icosahedron)
- **8**: Non-chiral Archimedean solids (11 solids, shared Hopf)
- **9**: Chiral snub solids (octonionic closure)

## Troubleshooting

### EOE Server Not Running

**Error**: `Request timeout` or `Connection refused`

**Solution**:
```bash
cd ../epistemic-observability-engine
racket main.rkt 8080
```

### Base H¹ Always Zero

**Problem**: Most programs have H¹ = 0 (sparse topology)

**Solution**: This is expected! The MCH framework solves this:
```typescript
const result = await mchClient.mchAscend(program);
// result.liftedH1 will be > 0 even if result.baseH1 = 0
```

### Octonionic Closure Not Reached

**Problem**: `octonionicClosure: false` even with `targetClosure: 'octonionic'`

**Solution**: Ensure `includeChiral: true`:
```typescript
const result = await mchClient.mchAscend(program, {
  targetClosure: 'octonionic',
  includeChiral: true  // Required for layer 9
});
```

## Performance Considerations

1. **Caching**: Base H¹ computation is cached
2. **Incremental Lifts**: Hopf lifts are applied incrementally
3. **Parallel Processing**: Layers 3-7 (Platonic) can be processed in parallel

## Advanced Usage

### Custom Hopf Lifts

```typescript
// Apply specific Hopf lift
const liftResult = await mchClient.applyHopfLift(
  complex,
  3,  // Layer
  MerkabaPrimitive.TETRAHEDRON
);
```

### Partial Ascent

```typescript
// Only go to layer 5 (partial closure)
const result = await mchClient.mchAscend(program, {
  targetClosure: 'partial',
  includeAllLayers: false
});
```

## References

- **Framework Documentation**: See `docs/MCH-FRAMEWORK-COMPLETE.md`
- **Integration Architecture**: See `docs/MCH-INTEGRATION-ARCHITECTURE.md`
- **Examples**: See `src/examples/mch-examples.ts`
- **H¹ Calculator**: See `docs/H1-COHOMOLOGY-DESIGN.md`

