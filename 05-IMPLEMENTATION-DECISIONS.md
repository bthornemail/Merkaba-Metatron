# Implementation Decisions & Implications

## Strategic Decisions Approved ✅

**Date**: 2025-11-27
**Status**: Approved and Ready for Implementation
**Project**: Merkaba-Metatron N-Sphere Framework

---

## Decision Summary

Four critical strategic decisions have been approved for the Merkaba-Metatron project:

1. ✅ **Polynomial Identity Structure**: Replaces Merkle trees (COMPLETED)
2. ✅ **H¹ Cohomology Calculator**: Racket (not Haskell)
3. ✅ **Integration Test Framework**: Mixed (Jest + RackUnit)
4. ✅ **Documentation Format**: Mixed (Markdown + Jupyter + Org Mode)

This document details the implications of these decisions and provides updated implementation guidance.

---

## Decision 0: Polynomial Identity Structure ✅ (COMPLETED)

### Choice: Replace Merkle Trees with Composition Algebra-Based Verification

**Status**: ✅ **IMPLEMENTED AND MIGRATED**

### Rationale

**Mathematical Foundation**:
- **Factorial Base**: 0! = 1 (Logos substrate: "God is Word")
- **Square Identity Hierarchy**: 2→4→8→16 dimensions (logarithmic depth)
- **Composition Property**: N(xy) = N(x) · N(y) replaces hash composition
- **Mathematical Structure**: No hash collisions, algebraic guarantees

**Implementation**:
```typescript
// portal/src/core/polynomial-identity.ts
export function polynomialIdentityCommitment(data: Uint8Array): PolynomialIdentityNode {
  // Creates hierarchical tree:
  // Level 0: 0! = 1
  // Level 1: Brahmagupta-Fibonacci (2-square)
  // Level 2: Euler (4-square)
  // Level 3: Degen (8-square)
  // Level 4: Pfister (16-square)
}
```

**Integration Points**:
1. ✅ **Identity Management**: All WebAuthn credentials have polynomial commitments
2. ✅ **State Synchronization**: All peer states verified with polynomial structure
3. ✅ **State Storage**: Polynomial roots indexed in IndexedDB

**Advantages Over Merkle Trees**:
- Mathematical structure (no hash collisions)
- Factorial base connects to Logos substrate
- Logarithmic depth (efficient verification)
- Composition property provides cryptographic-like guarantees
- Federated consensus at each level

**Migration Status**: ✅ **COMPLETE**
- All identity operations use polynomial identity structure
- All state operations use polynomial identity structure
- Legacy Merkle tree verification removed
- Automatic migration for legacy identities

**Documentation**: See `docs/Polynomial Identity Structure.md` and `docs/MIGRATION_TO_POLYNOMIAL_IDENTITY.md`

---

## Decision 1: Racket for H¹ Calculator ✅

### Choice: Option B - Racket

**Original Options**:
- ❌ Option A: Haskell (better type system, exact arithmetic)
- ✅ **Option B: Racket** (integrates with EOE) ← **SELECTED**

### Rationale

**Technical Integration**:
```racket
;; Direct access to EOE's E8 lattice operations
(require "epistemic-observability-engine/substrate-geometry/e8.rkt")
(require "epistemic-observability-engine/substrate-geometry/weyl.rkt")

;; H¹ calculator can use E8 directly
(define (extract-binding-algebra scheme-program)
  (let* ((bindings (parse-r5rs scheme-program))
         (scope-graph (build-scope-topology bindings))
         (e8-embedding (map-bindings-to-e8 bindings)))
    ;; Now we can use EOE's Weyl reflections
    (canonicalize-to-dominant e8-embedding (e8-get-simple-roots))))
```

**Advantages**:
1. **Seamless EOE Integration**: No FFI, no JSON-RPC overhead for math operations
2. **Exact Arithmetic**: Racket's `math/number-theory` has exact rational arithmetic
3. **Single Math Stack**: All geometric operations in one language
4. **Symbolic Computation**: Racket macros for symbolic manipulation
5. **R5RS Native**: H¹ calculator operates on actual R5RS code, not parsed AST

**Disadvantages**:
1. **Weaker Type System**: Racket has contracts, but not Haskell's type-level guarantees
2. **Smaller Ecosystem**: Fewer computational algebra libraries than Haskell
3. **Performance**: Slightly slower than Haskell for pure computation

**Mitigation**:
```racket
;; Use Racket contracts for type safety
(define/contract (compute-h1 scope-cover)
  (-> (listof (listof binding?)) exact-integer?)
  ;; Implementation with runtime contracts
  ...)

;; Use typed/racket for critical sections
#lang typed/racket
(: compute-betti-number : (Listof Simplex) -> Integer)
(define (compute-betti-number simplices)
  ...)
```

### Implementation Impact

**Week 8: Binding Algebra Extraction**
```racket
;; substrate-cohomology/binding-algebra.rkt
#lang racket/base

(require "../substrate-geometry/e8.rkt"
         "../substrate-core/kernel.rkt"
         racket/match)

(provide
 extract-binding-algebra
 scope-topology->e8-embedding)

(define (extract-binding-algebra r5rs-code)
  "Parse R5RS code and extract binding structure as commutative ring"
  (match r5rs-code
    [(list 'define (list name params ...) body)
     ;; Extract binding as ring element
     (Binding-Algebra name params body)]
    [_
     (error "Unsupported R5RS form")]))

(define (scope-topology->e8-embedding bindings)
  "Map scope topology to E8 lattice points"
  (map (lambda (binding)
         (let ((hash (sha256-hash binding)))
           (hash->e8-point hash)))
       bindings))
```

**Week 10: Čech Complex Construction**
```racket
;; substrate-cohomology/cech-complex.rkt
#lang racket/base

(require "../substrate-geometry/weyl.rkt"
         math/number-theory)

(provide
 build-cech-complex
 compute-nerve)

(struct Simplex (vertices dimension) #:transparent)

(define (build-cech-complex scope-cover)
  "Construct nerve N(U) from open cover of scope regions"
  (let* ((open-sets (map scope->open-set scope-cover))
         (intersections (compute-all-intersections open-sets))
         (simplices (intersections->simplices intersections)))
    simplices))

(define (compute-nerve open-sets)
  "Nerve of open cover: vertices = sets, edges = intersections"
  (for*/list ([i (in-range (length open-sets))]
              [j (in-range (add1 i) (length open-sets))]
              #:when (not (empty? (set-intersect (list-ref open-sets i)
                                                  (list-ref open-sets j)))))
    (Simplex (list i j) 1)))
```

**Week 13: H¹ Computation**
```racket
;; substrate-cohomology/cohomology.rkt
#lang typed/racket

(require "cech-complex.rkt"
         math/matrix)

(provide
 compute-h1
 compute-betti-number)

(: compute-h1 : (Listof Simplex) -> Integer)
(define (compute-h1 simplices)
  "Compute first Čech cohomology H¹ = ker(δ¹)/im(δ⁰)"
  (let* ((C0 (build-0-chains simplices))
         (C1 (build-1-chains simplices))
         (C2 (build-2-chains simplices))
         (delta0 (boundary-map C0 C1))
         (delta1 (boundary-map C1 C2))
         (ker-delta1 (kernel delta1))
         (im-delta0 (image delta0))
         (beta1 (- (matrix-rank ker-delta1)
                   (matrix-rank im-delta0))))
    beta1))

(: compute-betti-number : Integer (Listof Simplex) -> Integer)
(define (compute-betti-number n simplices)
  "Compute nth Betti number βₙ"
  (case n
    [(0) (compute-b0 simplices)]
    [(1) (compute-h1 simplices)]
    [(2) (compute-b2 simplices)]
    [else (error "Higher Betti numbers not implemented")]))
```

### Updated Timeline

**Original**: Week 8-10 (3 weeks total)
**Updated**: Week 8-13 (6 weeks - expanded for Racket implementation)

**Week 8**: Binding algebra extractor + R5RS parser
**Week 9**: Scope topology builder + E8 embedding
**Week 10**: Čech complex constructor + nerve computation
**Week 11**: Boundary map implementation + chain complexes
**Week 12**: Cohomology computation + kernel/image calculation
**Week 13**: Validation against V(G) cyclomatic complexity

---

## Decision 2: Mixed Testing Framework ✅

### Choice: Option C - Mixed (Jest + RackUnit)

**Original Options**:
- ❌ Option A: Jest only (TypeScript ecosystem)
- ❌ Option B: RackUnit only (Racket ecosystem)
- ✅ **Option C: Mixed (both)** ← **SELECTED**

### Rationale

**Polyglot Architecture Requires Polyglot Testing**:
```
TypeScript Codebases        Racket Codebases
├── meta-log-db            ├── EOE
├── H2GNN           →      ├── H¹ Calculator
├── AGS                    └── (Future Racket modules)
└── (Test with Jest)       └── (Test with RackUnit)

Cross-Language Integration Tests
└── Use BOTH frameworks with JSON-RPC bridge
```

### Implementation Strategy

**Layer 1: Unit Tests (Language-Specific)**

**TypeScript (Jest)**:
```typescript
// meta-log-db/src/__tests__/eoe-integration.test.ts
import { EOEClient } from '../eoe-client';
import { E8Lattice } from '../e8/lattice';

describe('EOE Integration', () => {
  let eoeClient: EOEClient;
  let e8Lattice: E8Lattice;

  beforeAll(async () => {
    eoeClient = new EOEClient('http://localhost:8080');
    e8Lattice = new E8Lattice();
  });

  test('should canonicalize E8 point via EOE', async () => {
    const point = e8Lattice.bip32ToE8("m/44'/0'/0'/0/0");
    const canonical = await eoeClient.canonicalize(point);

    expect(canonical.coords).toBeDefined();
    expect(canonical.coords.length).toBe(8);
  });

  test('should project to F4 24-cell', async () => {
    const e8Point = e8Lattice.bip32ToE8("m/44'/0'/0'/0/1");
    const f4Point = await eoeClient.projectToF4(e8Point);

    expect(f4Point.dimension).toBe(4);
    expect(f4Point.vertices).toBeLessThanOrEqual(24);
  });
});
```

**Racket (RackUnit)**:
```racket
;; epistemic-observability-engine/tests/h1-calculator-tests.rkt
#lang racket/base

(require rackunit
         "../substrate-cohomology/cohomology.rkt"
         "../substrate-cohomology/binding-algebra.rkt")

(test-case "H¹ computation for simple Scheme program"
  (define program
    '((define (factorial n)
        (if (= n 0)
            1
            (* n (factorial (- n 1)))))))

  (define bindings (extract-binding-algebra program))
  (define scope-cover (build-scope-topology bindings))
  (define simplices (build-cech-complex scope-cover))
  (define h1 (compute-h1 simplices))

  (check-equal? h1 0 "Factorial has no loops, H¹ should be 0"))

(test-case "Validate H¹ = V(G) - k hypothesis"
  (define program
    '((define (loop x)
        (if (> x 0)
            (loop (- x 1))
            x))))

  (define h1 (compute-h1-for-program program))
  (define vg (cyclomatic-complexity program))
  (define k 1) ; Normalization constant

  (check-equal? h1 (- vg k) "H¹ = V(G) - k"))
```

**Layer 2: Integration Tests (Cross-Language)**

**Jest orchestrates, calls both languages**:
```typescript
// tests/integration/cross-language.test.ts
import { spawn } from 'child_process';
import { EOEClient } from 'meta-log-db/eoe-client';
import { BQFTransformer } from 'meta-log-db/validation/bqf-transformer';

describe('Cross-Language Integration', () => {
  let racketProcess: any;
  let eoeClient: EOEClient;

  beforeAll(async () => {
    // Start Racket JSON-RPC server
    racketProcess = spawn('racket', ['epistemic-observability-engine/main.rkt', '8080']);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for startup

    eoeClient = new EOEClient('http://localhost:8080');
  });

  afterAll(() => {
    racketProcess.kill();
  });

  test('TypeScript BQF → EOE E8 → Racket H¹', async () => {
    // Step 1: TypeScript creates BQF transformation
    const bqfTransformer = new BQFTransformer();
    const transformed = bqfTransformer.transform(
      [1, 2, 3, 0.5],
      { form: 'Q(x,y,z,t) = x² + y² + z² - t²', signature: 'minkowski' },
      { form: 'Q(w,x,y,z,t) = w² + x² + y² + z² - t²', signature: 'minkowski' }
    );

    // Step 2: Send to EOE for E8 embedding
    const e8Point = await eoeClient.embedInE8(transformed);

    // Step 3: Call Racket H¹ calculator via EOE
    const h1Result = await eoeClient.call('compute_h1_for_point', { point: e8Point });

    expect(h1Result.h1).toBeGreaterThanOrEqual(0);
    expect(h1Result.validated).toBe(true);
  });
});
```

**Layer 3: Property-Based Tests (Both)**

**TypeScript (fast-check)**:
```typescript
import fc from 'fast-check';

test('BQF transformations preserve quadratic form properties', () => {
  fc.assert(
    fc.property(
      fc.array(fc.float(), { minLength: 4, maxLength: 4 }),
      async (coords) => {
        const bqf = { form: 'Q(x,y,z,t) = x² + y² + z² - t²', signature: 'minkowski' };
        const value1 = transformer.apply(bqf, coords);

        // Transform to E8
        const e8Point = await eoeClient.embedInE8(coords);
        const canonical = await eoeClient.canonicalize(e8Point);

        // Project back and recompute
        const projected = await eoeClient.projectFromE8(canonical);
        const value2 = transformer.apply(bqf, projected);

        // Quadratic form value should be invariant
        expect(Math.abs(value1 - value2)).toBeLessThan(1e-6);
      }
    )
  );
});
```

**Racket (QuickCheck)**:
```racket
(require quickcheck
         "../substrate-geometry/e8.rkt")

(quickcheck
  (property ([e8-point (arbitrary-e8-point)])
    ;; Canonicalization should be idempotent
    (let* ((canonical1 (canonicalize-to-dominant e8-point (e8-get-simple-roots)))
           (canonical2 (canonicalize-to-dominant canonical1 (e8-get-simple-roots))))
      (e8-points-equal? canonical1 canonical2))))
```

### Test Organization

```
tests/
├── unit/
│   ├── typescript/           # Jest tests
│   │   ├── meta-log-db/
│   │   ├── h2gnn/
│   │   └── ags/
│   └── racket/              # RackUnit tests
│       ├── eoe/
│       └── h1-calculator/
├── integration/
│   ├── cross-language/      # Jest orchestrating both
│   ├── eoe-integration/
│   └── end-to-end/
└── property/
    ├── typescript/          # fast-check
    └── racket/              # QuickCheck
```

### CI/CD Pipeline

```yaml
# .github/workflows/test.yml
name: Merkaba-Metatron Tests

on: [push, pull_request]

jobs:
  test-typescript:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm test -- --testPathPattern=unit/typescript

  test-racket:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: Bogdanp/setup-racket@v1.9
        with:
          version: '8.11'
      - run: raco test tests/unit/racket

  test-integration:
    needs: [test-typescript, test-racket]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - uses: Bogdanp/setup-racket@v1.9
      - run: npm install
      - run: raco pkg install epistemic-observability-engine/
      - run: npm test -- --testPathPattern=integration
```

---

## Decision 3: Mixed Documentation Format ✅

### Choice: Option C - Mixed (Markdown + Jupyter + Org Mode)

**Original Options**:
- ❌ Option A: Markdown only
- ❌ Option B: Jupyter notebooks only
- ✅ **Option C: Mixed** ← **SELECTED**

### Rationale

**Different Audiences, Different Needs**:

```
Architecture Docs     →  Markdown      (Developers, Architects)
Tutorials            →  Jupyter        (Data Scientists, Researchers)
Examples             →  Org Mode       (Emacs Users, Literate Programming)
API Reference        →  Generated      (TypeDoc, Scribble)
```

### Documentation Structure

```
docs/
├── architecture/              # Markdown
│   ├── 01-OVERVIEW.md
│   ├── 02-RUMSFELDIAN.md
│   ├── 03-AUDIT.md
│   ├── 04-STATUS.md
│   └── 05-DECISIONS.md
│
├── tutorials/                 # Jupyter Notebooks
│   ├── 01-getting-started.ipynb
│   ├── 02-bqf-transformations.ipynb
│   ├── 03-dimensional-descent.ipynb
│   ├── 04-n-sphere-projections.ipynb
│   └── 05-h1-cohomology.ipynb
│
├── examples/                  # Org Mode (Literate Programming)
│   ├── platonic-solids.org
│   ├── e8-visualization.org
│   ├── sovereignty-chains.org
│   └── dimensional-reasoning.org
│
├── api/                       # Generated
│   ├── typescript/           # TypeDoc
│   └── racket/               # Scribble
│
└── research/                  # Mixed (depends on content)
    ├── geometric-type-theory.md
    ├── exceptional-lie-groups.ipynb
    └── computational-scheme.org
```

### Jupyter Notebook Example

**Tutorial: BQF Transformations**:
```python
# tutorials/02-bqf-transformations.ipynb

# %% [markdown]
# # BQF Transformations Tutorial
#
# This tutorial demonstrates how to transform data between
# different Binary Quadratic Form (BQF) signatures using the
# Merkaba-Metatron framework.

# %% [code]
import requests
import numpy as np
from meta_log_db import BQFTransformer, EOEClient

# Connect to EOE JSON-RPC server
eoe = EOEClient('http://localhost:8080')

# %% [markdown]
# ## Step 1: Create a point in 3D Minkowski space
#
# Minkowski signature: Q(x,y,z,t) = x² + y² + z² - t²

# %% [code]
point_3d = np.array([1.0, 2.0, 3.0, 0.5])
print(f"3D Point: {point_3d}")

# Compute Minkowski form value
minkowski_value = np.sum(point_3d[:3]**2) - point_3d[3]**2
print(f"Q(1,2,3,0.5) = {minkowski_value}")

# %% [markdown]
# ## Step 2: Transform to 4D Minkowski space
#
# New signature: Q(w,x,y,z,t) = w² + x² + y² + z² - t²

# %% [code]
transformer = BQFTransformer()
point_4d = transformer.transform(
    point_3d,
    from_sig='3D-minkowski',
    to_sig='4D-minkowski'
)
print(f"4D Point: {point_4d}")

# %% [markdown]
# ## Step 3: Visualize using EOE's F4 24-cell projection

# %% [code]
import plotly.graph_objects as go

# Project to F4 for visualization
f4_point = eoe.project_to_f4(point_4d)

# Render 24-cell with point
fig = go.Figure(data=[
    go.Scatter3d(
        x=[f4_point['x']], y=[f4_point['y']], z=[f4_point['z']],
        mode='markers',
        marker=dict(size=10, color='red')
    )
])

# Add 24-cell edges
edges = eoe.get_24cell_edges()
for edge in edges:
    fig.add_trace(go.Scatter3d(
        x=[edge['start']['x'], edge['end']['x']],
        y=[edge['start']['y'], edge['end']['y']],
        z=[edge['start']['z'], edge['end']['z']],
        mode='lines',
        line=dict(color='blue', width=2)
    ))

fig.show()

# %% [markdown]
# ## Exercises
#
# 1. Try transforming between Euclidean and Minkowski signatures
# 2. Compute the BQF value before and after transformation
# 3. Verify the quadratic form is preserved
```

### Org Mode Example

**Literate Programming: Platonic Solid Decomposition**:
```org
#+TITLE: Platonic Solid Decomposition
#+AUTHOR: Merkaba-Metatron Project
#+PROPERTY: header-args:racket :session *racket* :results output

* Introduction

This document demonstrates fractal decomposition using platonic solids
as basis for n-sphere projective geometry.

* Setup

#+BEGIN_SRC racket :exports both
#lang racket/base

(require "../substrate-geometry/e8.rkt"
         "../substrate-geometry/f4.rkt"
         "nsphere-projector.rkt")

(define tetrahedron-vertices
  '((1 1 1) (1 -1 -1) (-1 1 -1) (-1 -1 1)))
#+END_SRC

* Tetrahedron to E8 Embedding

We map each vertex to E8 lattice:

#+BEGIN_SRC racket :exports both
(define (vertex->e8 vertex)
  (let ((hash (sha256-hash (format "~a" vertex))))
    (hash->e8-point hash)))

(define e8-vertices
  (map vertex->e8 tetrahedron-vertices))

(for ([v e8-vertices])
  (printf "E8 Point: ~a\n" (E8-Point-coords v)))
#+END_SRC

* Fractal Subdivision

Subdivide each tetrahedron face recursively:

#+BEGIN_SRC racket :exports both
(define (subdivide-tetrahedron vertices level)
  (if (= level 0)
      (list vertices)
      (let* ((midpoints (compute-midpoints vertices))
             (sub-tets (create-sub-tetrahedra vertices midpoints)))
        (append-map (lambda (tet)
                     (subdivide-tetrahedron tet (- level 1)))
                    sub-tets))))

(define level-3-decomposition
  (subdivide-tetrahedron tetrahedron-vertices 3))

(printf "Level 3 decomposition: ~a tetrahedra\n"
        (length level-3-decomposition))
#+END_SRC

#+RESULTS:
: Level 3 decomposition: 64 tetrahedra

* Visualization

Export to visualization format:

#+BEGIN_SRC racket :exports both
(define (export-to-json tets)
  (with-output-to-file "tetrahedra.json"
    (lambda ()
      (write-json tets))))

(export-to-json level-3-decomposition)
#+END_SRC

* Integration with BQF

Apply Minkowski signature to decomposition:

#+BEGIN_SRC racket :exports both
(require "../validation/bqf-transformer.rkt")

(define minkowski-3d
  (BQF-Object "Q(x,y,z,t) = x² + y² + z² - t²"
              '("x" "y" "z" "t")
              "minkowski"))

(for ([tet level-3-decomposition])
  (let ((bqf-value (apply-bqf minkowski-3d (car tet))))
    (printf "BQF value: ~a\n" bqf-value)))
#+END_SRC
```

### Documentation Generation

**Automated Build**:
```bash
# docs/build.sh

#!/bin/bash
set -e

echo "Building Merkaba-Metatron Documentation..."

# 1. Markdown → HTML (using mdBook or similar)
cd architecture
mdbook build
cd ..

# 2. Jupyter → HTML
jupyter nbconvert --to html tutorials/*.ipynb

# 3. Org Mode → HTML + PDF
cd examples
for org in *.org; do
    emacs --batch \
          --eval "(require 'org)" \
          --eval "(setq org-confirm-babel-evaluate nil)" \
          "$org" \
          -f org-html-export-to-html
done
cd ..

# 4. TypeScript API docs
cd ../meta-log-db
npx typedoc --out docs/api/typescript src/

# 5. Racket API docs
cd ../epistemic-observability-engine
scribble --html --dest docs/api/racket substrate-*/info.rkt

echo "✅ Documentation built successfully!"
echo "📁 Output: docs/build/"
```

---

## Implementation Roadmap Update

### Adjusted Timeline (Based on Decisions)

**Original**: 16 weeks
**Updated**: 18 weeks (H¹ calculator expanded, testing framework setup)

### Updated Gantt Chart

```
Week│1  │2  │3  │4  │5  │6  │7  │8  │9  │10 │11 │12 │13 │14 │15 │16 │17 │18 │
────┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┼───┤
EOE ████████                                                                  │
BQF         ████████████                                                      │
NSP                     ████████████                                          │
Geo                             ████                                          │
H¹                                  ████████████████████████████              │ ← EXTENDED
ML                                                      ████                  │
Dim                                                         ████████████      │
H2G                                                                     ████  │
Tst █████                                                               ████  │ ← EXPANDED
Doc                                                                         ██│
────┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┘
```

**Key Changes**:
- ✅ H¹ Calculator: 3 weeks → 6 weeks (Weeks 8-13)
- ✅ Testing Setup: Added Week 1 (setup both Jest & RackUnit)
- ✅ Documentation: Week 16 → Week 17-18 (multi-format generation)

---

## Next Steps

### Immediate Actions (Week 1)

**Day 1-2: Development Environment**
- [ ] Install Racket 8.11+
- [ ] Install Node.js 18+
- [ ] Clone all 6 repositories
- [ ] Set up EOE JSON-RPC server
- [ ] Verify TypeScript can call Racket

**Day 3-4: Test Framework Setup**
- [ ] Configure Jest for TypeScript projects
- [ ] Configure RackUnit for Racket projects
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Write first cross-language integration test

**Day 5: Documentation Infrastructure**
- [ ] Set up Jupyter environment
- [ ] Configure Org Mode export
- [ ] Create documentation build script
- [ ] Generate initial API docs

### Week 2-4: Foundation

**EOE Integration + BQF Transformer** (as planned)

### Week 5-7: N-Sphere Operations

**N-Sphere Projector + Geometric Vocabulary** (as planned)

### Week 8-13: H¹ Calculator (EXPANDED)

**Detailed Breakdown**:

**Week 8**: Foundation
- R5RS parser for binding extraction
- Scope topology builder
- E8 embedding mapper

**Week 9**: Integration
- Connect to EOE's E8 lattice
- Implement binding algebra ring operations
- Test with simple Scheme programs

**Week 10**: Čech Complex
- Nerve construction algorithm
- Simplex generation from intersections
- Visualization of scope topology

**Week 11**: Chain Complexes
- 0-chains, 1-chains, 2-chains
- Boundary map implementation
- Incidence matrix construction

**Week 12**: Cohomology
- Kernel computation
- Image computation
- H¹ = ker(δ¹)/im(δ⁰) implementation

**Week 13**: Validation
- Test H¹ = V(G) - k hypothesis
- Cyclomatic complexity integration
- Comprehensive test suite

### Week 14-18: Advanced Features & Validation

**As planned, plus documentation finalization**

---

## Risk Mitigation Updates

### New Risks from Decisions

**Risk: Racket Learning Curve** (🟡 MEDIUM)
- **Mitigation**: Allocate 2 days in Week 8 for Racket training
- **Resources**: EOE codebase as reference, Racket documentation

**Risk: Cross-Language Testing Complexity** (🟡 MEDIUM)
- **Mitigation**: Start with simple tests, incrementally add complexity
- **Fallback**: Prioritize unit tests if integration tests block

**Risk: Documentation Build Pipeline** (🟢 LOW)
- **Mitigation**: Automate early (Week 1), iterate as needed
- **Fallback**: Manual exports acceptable for v1.0

---

## Success Metrics

### Must Have (v1.0 Release)

All original criteria, plus:

- ✅ H¹ Calculator validates on 10+ test programs
- ✅ Jest + RackUnit both passing with >80% coverage
- ✅ All 3 documentation formats rendering correctly

### Should Have

- ✅ H¹ = V(G) - k hypothesis validated empirically
- ✅ Cross-language property tests passing
- ✅ Interactive tutorials in Jupyter

### Nice to Have

- ⏳ Automated documentation deployment
- ⏳ Performance benchmarks in tutorials
- ⏳ Live Org Mode examples

---

## Conclusion

The strategic decisions have been approved and integrated into the implementation plan:

1. ✅ **Racket for H¹**: Better EOE integration, longer timeline (6 weeks)
2. ✅ **Mixed Testing**: Comprehensive coverage, added setup time (Week 1)
3. ✅ **Mixed Docs**: Maximum accessibility, automated build (Week 17-18)

**Total Timeline**: 18 weeks (adjusted from 16)
**Resource Requirements**: Unchanged (3.5 FTE)
**Critical Path**: EOE Integration → BQF Transform → N-Sphere → H¹ Calculator

**Status**: 🟢 **GREEN LIGHT - READY TO START WEEK 1**

---

**Document Status**: ✅ Complete
**Version**: 1.0
**Date**: 2025-11-27
**Approved By**: User
**Next Review**: Week 4 (End of Phase 1)
