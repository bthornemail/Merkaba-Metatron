# MCH Framework Quick Reference

## Quick Start

```typescript
import { MCHFrameworkClient, H1CohomologyClient } from 'merkaba-metatron';

const h1Client = new H1CohomologyClient();
const mchClient = new MCHFrameworkClient(h1Client);

const result = await mchClient.mchAscend(program);
```

## API Cheat Sheet

### Main Methods

| Method | Description | Returns |
|--------|-------------|---------|
| `mchAscend(program, options?)` | Full 9-layer ascent | `MCHResult` |
| `applyHopfLift(complex, layer, primitive?)` | Single Hopf lift | `HopfLiftResult` |
| `addMerkabaPrimitive(complex, primitive)` | Add primitive | `ChainComplex` |
| `computeOctonionicClosure(complex)` | Octonionic closure | `OctonionicClosure` |

### Options

```typescript
interface MCHOptions {
  includeAllLayers?: boolean;      // Default: true
  targetClosure?: 'octonionic' | 'partial';  // Default: 'octonionic'
  includeChiral?: boolean;         // Default: true
  verbose?: boolean;                // Default: false
}
```

## Layer Reference

| Layer | Primitive | Hopf Type | Effect |
|-------|-----------|-----------|--------|
| 0 | Point | Projective | H⁰ = 1 |
| 1 | Line | S¹→S¹ | H¹ = 0 |
| 2 | Plane | S³→S² | H¹ > 0 |
| 3-7 | 5 Platonic | S³→S² | +1 β₁ each |
| 8 | 11 Archimedean | S³→S² | Shared Hopf |
| 9 | 2 Chiral | S⁷→S⁴ | β₁ → β₃, β₇ |

## Merkaba Primitives

### Euclidean (3)
- `POINT`, `LINE`, `PLANE`

### Platonic (5)
- `TETRAHEDRON`, `CUBE`, `OCTAHEDRON`, `DODECAHEDRON`, `ICOSAHEDRON`

### Archimedean (13)
- 11 non-chiral: `TRUNCATED_TETRAHEDRON`, `CUBOCTAHEDRON`, etc.
- 2 chiral: `SNUB_CUBE`, `SNUB_DODECAHEDRON`

## Result Structure

```typescript
interface MCHResult {
  baseH1: number;                    // Original H¹ (often 0)
  liftedH1: number;                  // After ascent
  liftedBettiNumbers: BettiNumbers; // β₀ through β₇
  closureLevel: number;              // 0-9
  octonionicClosure: boolean;        // Reached?
  merkabaPrimitives: MerkabaPrimitive[];
  layers: HopfLayerResult[];
  chiralTransformation?: ChiralTransformation;
}
```

## Common Patterns

### Solve H¹ Zero Problem

```typescript
const result = await mchClient.mchAscend(program);
// result.baseH1 = 0, result.liftedH1 > 0
```

### Layer-by-Layer Tracking

```typescript
const result = await mchClient.mchAscend(program, {
  includeAllLayers: true
});

for (const layer of result.layers) {
  console.log(`Layer ${layer.layer}: β₁ = ${layer.bettiNumbers.beta1}`);
}
```

### Octonionic Closure

```typescript
const result = await mchClient.mchAscend(program, {
  targetClosure: 'octonionic',
  includeChiral: true
});

if (result.octonionicClosure) {
  console.log('β₃:', result.liftedBettiNumbers.beta3);
  console.log('β₇:', result.liftedBettiNumbers.beta7);
}
```

## Error Handling

```typescript
try {
  const result = await mchClient.mchAscend(program);
} catch (error) {
  if (error.message.includes('timeout')) {
    // EOE server not running
  } else if (error.message.includes('RPC Error')) {
    // RPC error from server
  }
}
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `Request timeout` | Start EOE server: `racket main.rkt 8080` |
| `baseH1 = 0` | Expected! Use `liftedH1` instead |
| `octonionicClosure = false` | Set `includeChiral: true` |
| Import errors | Check `src/client/index.ts` exports |

## See Also

- **Full Documentation**: `docs/MCH-FRAMEWORK-USAGE.md`
- **Framework Details**: `docs/MCH-FRAMEWORK-COMPLETE.md`
- **Examples**: `src/examples/mch-examples.ts`

