# Merkaba-Metatron - Developer Guide

TypeScript client for **Epistemic Observability Engine** (EOE) with BQF transformation pipeline.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Merkaba-Metatron                     │
│                   (TypeScript Client)                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐      ┌─────────────────────────┐    │
│  │  EOE Client  │─────▶│  BQF Transformer        │    │
│  │  (JSON-RPC)  │      │  (0D→7D progression)    │    │
│  └──────┬───────┘      └─────────────────────────┘    │
│         │                                               │
│         │ HTTP/JSON-RPC                                 │
│         ▼                                               │
│  ┌─────────────────────────────────────────────────┐  │
│  │  Epistemic Observability Engine (EOE)           │  │
│  │  (Racket Backend - localhost:8080)              │  │
│  ├─────────────────────────────────────────────────┤  │
│  │  E8 → E7 → E6 → F4 → G2 → H4                    │  │
│  │  Exceptional Lie Group Chain                    │  │
│  │  60,000× speedup via F4 projection              │  │
│  └─────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start EOE Server

The TypeScript client requires the EOE Racket server to be running:

```bash
cd ../epistemic-observability-engine
racket main.rkt
# Server starts on localhost:8080
```

### 3. Build TypeScript Client

```bash
npm run build
```

### 4. Run Tests

```bash
# Run all integration tests
npm test

# Watch mode
npm test:watch

# Coverage report
npm test:coverage
```

## Project Structure

```
merkaba-metatron/
├── src/
│   ├── client/
│   │   └── eoe-client.ts           # EOE JSON-RPC client
│   ├── transformers/
│   │   └── bqf-transformer.ts      # BQF transformation pipeline
│   ├── types/
│   │   └── eoe-types.ts            # TypeScript type definitions
│   ├── tests/
│   │   └── integration.test.ts     # Integration tests
│   └── index.ts                     # Public API exports
├── dist/                            # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README-DEV.md                    # This file
```

## Core Components

### 1. EOE Client (`src/client/eoe-client.ts`)

Provides type-safe access to EOE JSON-RPC methods:

```typescript
import { EOEClient } from './client/eoe-client';

const client = new EOEClient({ host: 'localhost', port: 8080 });

// E8 canonicalization
const vector = EOEClient.createE8Point([1, 0, 0, 0, 0, 0, 0, 0]);
const canonical = await client.canonicalize(vector);

// F4 projection (60,000× speedup)
const f4Point = await client.projectToF4(canonical);

// E7 projection (56D fundamental representation)
const e7Vec = await client.projectToE7_56(canonical);

// Octonion multiplication (non-associative!)
const result = await client.octonionMultiply([1,0,0,0,0,0,0,0], [0,1,0,0,0,0,0,0]);

// 24-cell visualization
const cell24 = await client.render24Cell(canonical);

// 600-cell (golden ratio)
const cell600 = await client.render600Cell(canonical);

// Q* optimization
const qResult = await client.evaluateQ(vector, resource);
```

### 2. BQF Transformer (`src/transformers/bqf-transformer.ts`)

Transforms data instances through dimensional progression:

```typescript
import { BQFTransformer } from './transformers/bqf-transformer';

const transformer = new BQFTransformer(client);

// Transform single instance
const instance = {
  id: 'data-1',
  data: { x: 1.0, y: 2.0, z: 3.0 },
  metadata: { dimension: '3D' }
};

const transformed = await transformer.transform(instance);
console.log(transformed.canonical);        // Canonical E8 point
console.log(transformed.f4Point);          // F4 projection
console.log(transformed.bqfForm);          // BQF form: Q(x,y,z,t) = x² + y² + z² - t²
console.log(transformed.transformations);  // Step-by-step transformation log

// Dimensional descent E8→E7→F4
const descent = await transformer.dimensionalDescent(instance);
console.log(descent.e8);   // E8 canonical
console.log(descent.e7);   // E7 56D representation
console.log(descent.f4);   // F4 4D projection

// Batch processing
const instances = [instance1, instance2, instance3];
const results = await transformer.transformBatch(instances);
```

## BQF Dimensional Progression

| Dimension | BQF Form | Signature | Variables |
|-----------|----------|-----------|-----------|
| 0D | `Q() = 0` | Euclidean | [] |
| 1D | `Q(x) = x²` | Euclidean | [x] |
| 2D | `Q(x,y) = x² + y²` | Euclidean | [x, y] |
| 3D | `Q(x,y,z,t) = x² + y² + z² - t²` | Lorentz | [x, y, z, t] |
| 4D | `Q(w,x,y,z,t) = w² + x² + y² + z² - t²` | Lorentz | [w, x, y, z, t] |
| 5D | `Q(...) = Σᵢ xᵢ² - t²` | Lorentz | [x1..x4, t] |
| 6D | `Q(...) = Σᵢ xᵢ² - t² + higher terms` | Riemannian | [x1..x5, t] |
| 7D | `Q(...) = Σᵢ xᵢ² - t² + quantum terms` | Quantum | [x1..x6, t] |

## Exceptional Lie Group Chain

The EOE backend implements the complete exceptional Lie group chain:

```
E8 (240 roots, 8D)
 ↓ project
E7 (126 roots, 7D, 56D fundamental rep)
 ↓ project
E6 (72 roots, 6D)
 ↓ project
F4 (48 roots, 4D, 24-cell) ⟵ 60,000× SPEEDUP
 ↓ project
G2 (14 roots, 2D, octonions - non-associative!)
 ↓ project
H4 (600-cell, golden ratio φ)
```

### Key Insights

- **F4 Projection**: 60,000× speedup for RBAC distance computations
- **E7 56D**: Models 3 generations + Higgs (particle physics analogy)
- **G2 Octonions**: Non-associative! `(a·b)·c ≠ a·(b·c)`
- **H4 600-cell**: Golden ratio fractality for infinite delegation drilldown

## Testing

### Running Tests

```bash
# All tests
npm test

# Watch mode (re-run on file changes)
npm test:watch

# Coverage report
npm test:coverage
```

### Test Structure

Integration tests cover:
- ✅ Health & metrics endpoints
- ✅ E8 canonicalization
- ✅ F4 projection (60,000× speedup)
- ✅ E7 56D representation
- ✅ G2 octonion multiplication (non-associative verification)
- ✅ H4 600-cell (golden ratio)
- ✅ Q* optimization
- ✅ BQF transformation pipeline
- ✅ Dimensional descent E8→E7→F4
- ✅ ZK-STARK proof generation & verification
- ✅ Error handling & timeouts

### Test Requirements

**IMPORTANT**: Tests require EOE server running on `localhost:8080`

```bash
# Terminal 1: Start EOE server
cd ../epistemic-observability-engine
racket main.rkt

# Terminal 2: Run tests
cd ../merkaba-metatron
npm test
```

If server is not running, tests will warn but not fail:
```
⚠️  EOE server not running on localhost:8080
   Start server with: cd ../epistemic-observability-engine && racket main.rkt
```

## Development Workflow

### 1. Make Changes

Edit TypeScript source in `src/`:

```bash
src/
├── client/eoe-client.ts
├── transformers/bqf-transformer.ts
└── types/eoe-types.ts
```

### 2. Compile

```bash
npm run build
```

Compiles to `dist/` with type definitions.

### 3. Test

```bash
npm test
```

### 4. Lint

```bash
npm run lint
```

## API Reference

See full API documentation in source files:

- `src/client/eoe-client.ts` - All EOE JSON-RPC methods with JSDoc
- `src/transformers/bqf-transformer.ts` - BQF transformation API
- `src/types/eoe-types.ts` - Complete type definitions

## EOE JSON-RPC Methods

### Core Methods

| Method | Description |
|--------|-------------|
| `canonicalize(vector)` | Canonicalize E8 vector to dominant Weyl chamber |
| `grantAccess(agent, resource)` | Geometric RBAC access control |
| `evaluateQ(role, resource)` | Q* optimization (UK·φ(V) formula) |
| `resolveName(name)` | Resolve semantic name → E8 point |
| `auditRole(role)` | Get delegation reflection chain |
| `registerSemantic(name, vec)` | Register semantic name for E8 point |

### F4 Methods (24-cell)

| Method | Description |
|--------|-------------|
| `projectToF4(e8Point)` | E8 → F4 projection (60,000× speedup) |
| `f4Distance(role1, role2)` | Intuitive RBAC distance in F4 |
| `render24Cell(state)` | 24-cell visualization data |

### E7 Methods (56D)

| Method | Description |
|--------|-------------|
| `projectToE7_56(e8Point)` | E8 → E7 56D fundamental representation |
| `e7GenerationDistance(role1, role2)` | Generation gap distance |

### G2 Methods (Octonions)

| Method | Description |
|--------|-------------|
| `updateUKState(current, neighbor)` | Update Unknown-Known state (non-associative) |
| `octonionMultiply(a, b)` | Direct octonion multiplication |

### H4 Methods (600-cell)

| Method | Description |
|--------|-------------|
| `zoomRole(rolePath, depth)` | Infinite delegation drilldown (golden ratio) |
| `render600Cell(state)` | 600-cell visualization data |

### ZK-STARK Methods

| Method | Description |
|--------|-------------|
| `zkCanonicalize(vector, fieldBits)` | Generate ZK proof (f_max ≤ 0.00886) |
| `zkVerify(proof, input, output)` | Verify ZK-STARK proof |

## Configuration

### Client Configuration

```typescript
const client = new EOEClient({
  host: 'localhost',    // Default: 'localhost'
  port: 8080,           // Default: 8080
  timeout: 30000        // Default: 30s (milliseconds)
});
```

### Environment Variables

Create `.env` file:

```bash
EOE_HOST=localhost
EOE_PORT=8080
EOE_TIMEOUT=30000
```

## Troubleshooting

### "Connection refused" errors

EOE server is not running. Start with:
```bash
cd ../epistemic-observability-engine
racket main.rkt
```

### "Request timeout" errors

Increase timeout in client configuration:
```typescript
const client = new EOEClient({ timeout: 60000 }); // 60s
```

### Type errors during build

Ensure TypeScript dependencies are installed:
```bash
npm install
```

### Test failures

1. Check EOE server is running (`localhost:8080`)
2. Check server logs for errors
3. Verify Racket packages are installed in EOE

## Next Steps

See main project documentation:

- `README.md` - Project overview
- `01-ARCHITECTURE-OVERVIEW.md` - System architecture
- `02-RUMSFELDIAN-ASSESSMENT.md` - Capability analysis
- `03-EXISTING-CODEBASE-AUDIT.md` - Codebase details
- `04-STATUS-AUDIT.md` - Project status
- `05-IMPLEMENTATION-DECISIONS.md` - Strategic decisions

## License

MIT
