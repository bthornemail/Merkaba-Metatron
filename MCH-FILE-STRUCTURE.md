# MCH Framework File Structure

Complete file structure for the Unified Merkaba–CST–Hopf Framework implementation.

## Documentation Files

```
docs/
├── MCH-FRAMEWORK-COMPLETE.md          # Complete framework explanation
├── MCH-INTEGRATION-ARCHITECTURE.md    # Integration design and API
├── MCH-FRAMEWORK-USAGE.md             # Usage guide and examples
└── MCH-QUICK-REFERENCE.md             # Quick reference cheat sheet
```

## TypeScript Implementation

```
src/
├── types/
│   ├── mch-types.ts                   # MCH type definitions
│   └── index.ts                       # Type exports
├── client/
│   ├── mch-framework-client.ts        # MCH framework client
│   └── index.ts                       # Client exports
├── integration/
│   └── mch-hopf-integration.ts        # Hopf fibrations bridge
├── tests/
│   └── mch-framework.test.ts          # Test suite
└── examples/
    └── mch-examples.ts                # Usage examples
```

## Racket Modules

```
racket-modules/
├── mch-framework.rkt                  # Main MCH Racket module
├── merkaba-primitives.rkt             # Merkaba primitives module
└── rpc-handlers.md                    # RPC handler documentation
```

## Integration Points

### With Existing H¹ Calculator
- **Extends**: `src/client/h1-cohomology-client.ts`
- **Uses**: Existing H¹ computation as base
- **Location**: Same directory structure

### With Hopf Fibrations
- **Reuses**: `portal/src/core/hopf-fibrations.ts`
- **Bridges**: `src/integration/mch-hopf-integration.ts`
- **Maps**: TypeScript Hopf → Racket homology

### With EOE Server
- **RPC Methods**: `mch.ascend`, `mch.hopflift`, `mch.merkaba_primitive`, `mch.octonionic_closure`
- **Integration**: Copy Racket modules to `epistemic-observability-engine/substrate-cohomology/`
- **Documentation**: See `racket-modules/rpc-handlers.md`

## File Sizes

| File | Lines | Purpose |
|------|-------|---------|
| `mch-types.ts` | ~400 | Type definitions |
| `mch-framework-client.ts` | ~300 | Main client |
| `mch-hopf-integration.ts` | ~300 | Hopf bridge |
| `mch-framework.rkt` | ~150 | Racket module |
| `merkaba-primitives.rkt` | ~150 | Primitives |
| `mch-framework.test.ts` | ~250 | Tests |
| `mch-examples.ts` | ~300 | Examples |
| **Total** | **~1,850** | **All files** |

## Import Paths

### TypeScript

```typescript
// Types
import { MCHResult, MerkabaPrimitive } from './types/mch-types';

// Client
import { MCHFrameworkClient } from './client/mch-framework-client';
import { H1CohomologyClient } from './client/h1-cohomology-client';

// Integration
import { applyHopfLiftToComplex } from './integration/mch-hopf-integration';
```

### Racket

```racket
(require "mch-framework.rkt")
(require "merkaba-primitives.rkt")
```

## Dependencies

### TypeScript Dependencies
- `@jest/globals` - Testing
- Existing H¹ client types
- Portal Hopf fibrations

### Racket Dependencies
- `racket/base` - Base Racket
- `racket/match` - Pattern matching
- `racket/list` - List operations
- `racket/set` - Set operations
- `racket/hash` - Hash operations

## Testing

```
src/tests/
└── mch-framework.test.ts
    ├── MCH Ascent tests
    ├── Hopf Lift tests
    ├── Merkaba Primitives tests
    ├── Octonionic Closure tests
    └── Integration tests
```

## Examples

```
src/examples/
└── mch-examples.ts
    ├── exampleFactorial()
    ├── exampleMutualRecursion()
    ├── exampleComplexProgram()
    ├── exampleBettiProgression()
    └── exampleH1ZeroProblem()
```

## Documentation Hierarchy

1. **Quick Start**: `MCH-QUICK-REFERENCE.md`
2. **Usage**: `MCH-FRAMEWORK-USAGE.md`
3. **Architecture**: `MCH-INTEGRATION-ARCHITECTURE.md`
4. **Complete**: `MCH-FRAMEWORK-COMPLETE.md`

## Next Steps

1. **Copy Racket modules** to EOE repository
2. **Implement RPC handlers** in EOE server
3. **Run integration tests** against Racket server
4. **Add visualization** for Betti progression

