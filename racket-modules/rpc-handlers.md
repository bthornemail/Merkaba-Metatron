# MCH Framework RPC Handlers

This document describes the RPC handlers that need to be added to the EOE Racket server to support the MCH framework.

## Location

These handlers should be added to:
```
epistemic-observability-engine/rpc/handlers.rkt
```

## RPC Methods

### 1. `mch.ascend`

**Description**: Perform full MCH ascent (9-layer Hopf lift with Merkaba primitives)

**Parameters**:
```json
{
  "program": "<R5RS code string or AST>",
  "options": {
    "includeAllLayers": true,
    "targetClosure": "octonionic",
    "includeChiral": true,
    "verbose": false
  }
}
```

**Returns**:
```json
{
  "baseH1": 0,
  "liftedH1": 5,
  "bettiNumbers": {
    "beta0": 1,
    "beta1": 5,
    "beta2": 0,
    "beta3": 1,
    "beta4": 0,
    "beta5": 0,
    "beta6": 0,
    "beta7": 1
  },
  "closureLevel": 9,
  "octonionicClosure": true,
  "merkabaPrimitives": ["point", "line", "plane", ...],
  "layers": [...]
}
```

**Implementation**:
```racket
(define (handle-rpc-mch-ascend params)
  (let* ([program (hash-ref params 'program)]
         [options (hash-ref params 'options (hash))]
         [result (mch-ascend program #:options options)])
    (mch-result->json result)))
```

### 2. `mch.hopflift`

**Description**: Apply a single Hopf lift to a chain complex

**Parameters**:
```json
{
  "complex": { ... },
  "layer": 3,
  "primitive": "tetrahedron"
}
```

**Returns**:
```json
{
  "complex": { ... },
  "bettiChange": {
    "beta1": 1
  },
  "layer": 3,
  "primitive": "tetrahedron"
}
```

**Implementation**:
```racket
(define (handle-rpc-hopflift params)
  (let* ([complex (json->chain-complex (hash-ref params 'complex))]
         [layer (hash-ref params 'layer)]
         [primitive (hash-ref params 'primitive #f)])
    (let ([result (apply-hopflift complex layer primitive)])
      (hopflift-result->json result))))
```

### 3. `mch.merkaba_primitive`

**Description**: Add a Merkaba primitive to the chain complex

**Parameters**:
```json
{
  "complex": { ... },
  "primitive": "tetrahedron"
}
```

**Returns**:
```json
{
  "complex": { ... },
  "bettiChange": {
    "beta1": 1
  }
}
```

**Implementation**:
```racket
(define (handle-rpc-merkaba-primitive params)
  (let* ([complex (json->chain-complex (hash-ref params 'complex))]
         [primitive (string->symbol (hash-ref params 'primitive))])
    (let ([result (add-merkaba-primitive complex primitive)])
      (merkaba-result->json result))))
```

### 4. `mch.octonionic_closure`

**Description**: Compute octonionic closure (final chiral transformation)

**Parameters**:
```json
{
  "complex": { ... }
}
```

**Returns**:
```json
{
  "reached": true,
  "fanoPlaneEncoding": {
    "points": [1, 2, 3, 4, 5, 6, 7],
    "lines": [[1, 2, 3], ...],
    "multiplicationTable": [...]
  },
  "g2Symmetry": true,
  "exceptionalLieAlgebra": "G2",
  "bettiNumbers": {
    "beta0": 1,
    "beta1": 0,
    "beta2": 0,
    "beta3": 1,
    "beta4": 0,
    "beta5": 0,
    "beta6": 0,
    "beta7": 1
  }
}
```

**Implementation**:
```racket
(define (handle-rpc-octonionic-closure params)
  (let ([complex (json->chain-complex (hash-ref params 'complex))])
    (let ([result (compute-octonionic-closure complex)])
      (octonionic-closure->json result))))
```

## Integration with Existing RPC Server

Add to `epistemic-observability-engine/rpc/server.rkt`:

```racket
(define (handle-rpc-request request)
  (match (hash-ref request 'method)
    ;; Existing H¹ methods
    ["h1.extract_binding_algebra" (handle-rpc-h1-extract-binding-algebra (hash-ref request 'params))]
    ["h1.build_scope_topology" (handle-rpc-h1-build-scope-topology (hash-ref request 'params))]
    ;; ... other H¹ methods ...
    
    ;; New MCH methods
    ["mch.ascend" (handle-rpc-mch-ascend (hash-ref request 'params))]
    ["mch.hopflift" (handle-rpc-hopflift (hash-ref request 'params))]
    ["mch.merkaba_primitive" (handle-rpc-merkaba-primitive (hash-ref request 'params))]
    ["mch.octonionic_closure" (handle-rpc-octonionic-closure (hash-ref request 'params))]
    
    [_ (error "Unknown method" (hash-ref request 'method))]))
```

## Serialization

You'll need to implement JSON serialization for:
- `chain-complex` → JSON
- `betti-numbers` → JSON
- `mch-result` → JSON
- `octonionic-closure` → JSON

And deserialization:
- JSON → `chain-complex`
- JSON → `betti-numbers`

## Error Handling

All handlers should catch errors and return proper JSON-RPC error responses:

```racket
(with-handlers
  ([exn? (lambda (e)
           (hash 'error
                 (hash 'code -32000
                       'message (exn-message e))))])
  (handle-rpc-mch-ascend params))
```

