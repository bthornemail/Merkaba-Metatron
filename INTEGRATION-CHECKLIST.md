# MCH Framework Integration Checklist

Use this checklist when integrating the MCH framework into the EOE (epistemic-observability-engine) repository.

## Pre-Integration

- [ ] Review `docs/MCH-FRAMEWORK-COMPLETE.md` for framework understanding
- [ ] Review `docs/MCH-INTEGRATION-ARCHITECTURE.md` for integration design
- [ ] Review `racket-modules/rpc-handlers.md` for RPC specifications
- [ ] Ensure EOE repository is accessible
- [ ] Ensure Racket 8.x is installed

## Racket Module Integration

### Step 1: Copy Modules

- [ ] Copy `racket-modules/mch-framework.rkt` to `epistemic-observability-engine/substrate-cohomology/mch-framework.rkt`
- [ ] Copy `racket-modules/merkaba-primitives.rkt` to `epistemic-observability-engine/substrate-cohomology/merkaba-primitives.rkt`
- [ ] Verify file paths are correct

### Step 2: Update Dependencies

- [ ] Add `mch-framework.rkt` to `substrate-cohomology/info.rkt` provides
- [ ] Add `merkaba-primitives.rkt` to `substrate-cohomology/info.rkt` provides
- [ ] Ensure all required Racket packages are listed

### Step 3: Integration with Existing Modules

- [ ] Verify `mch-framework.rkt` can import from `cohomology.rkt`
- [ ] Verify `mch-framework.rkt` can import from `chain-complex.rkt`
- [ ] Verify `mch-framework.rkt` can import from `cech-complex.rkt`
- [ ] Test compilation: `raco make substrate-cohomology/mch-framework.rkt`

## RPC Handler Integration

### Step 4: Add RPC Handlers

- [ ] Open `epistemic-observability-engine/rpc/handlers.rkt`
- [ ] Add `handle-rpc-mch-ascend` function
- [ ] Add `handle-rpc-hopflift` function
- [ ] Add `handle-rpc-merkaba-primitive` function
- [ ] Add `handle-rpc-octonionic-closure` function
- [ ] Reference `racket-modules/rpc-handlers.md` for specifications

### Step 5: Update RPC Server

- [ ] Open `epistemic-observability-engine/rpc/server.rkt`
- [ ] Add routing for `mch.ascend` → `handle-rpc-mch-ascend`
- [ ] Add routing for `mch.hopflift` → `handle-rpc-hopflift`
- [ ] Add routing for `mch.merkaba_primitive` → `handle-rpc-merkaba-primitive`
- [ ] Add routing for `mch.octonionic_closure` → `handle-rpc-octonionic-closure`

### Step 6: JSON Serialization

- [ ] Implement `chain-complex->json` function
- [ ] Implement `json->chain-complex` function
- [ ] Implement `betti-numbers->json` function
- [ ] Implement `json->betti-numbers` function
- [ ] Implement `mch-result->json` function
- [ ] Test serialization round-trip

## Testing

### Step 7: Unit Tests

- [ ] Create `tests/mch-framework-tests.rkt`
- [ ] Test `mch-ascend` function
- [ ] Test `hopf-lift-s3-s2` function
- [ ] Test `hopf-lift-octonionic` function
- [ ] Test `add-merkaba-primitive` function
- [ ] Run: `raco test tests/mch-framework-tests.rkt`

### Step 8: Integration Tests

- [ ] Start EOE server: `racket main.rkt 8080`
- [ ] Run TypeScript tests: `npm test -- mch-framework`
- [ ] Verify RPC calls work
- [ ] Verify results match expected values

### Step 9: End-to-End Tests

- [ ] Test simple program (factorial)
- [ ] Test mutual recursion program
- [ ] Test complex program with nested scopes
- [ ] Verify H¹ Zero Problem solution
- [ ] Verify octonionic closure reaches layer 9

## TypeScript Integration

### Step 10: Verify Imports

- [ ] Verify `src/client/mch-framework-client.ts` compiles
- [ ] Verify `src/types/mch-types.ts` compiles
- [ ] Verify `src/integration/mch-hopf-integration.ts` compiles
- [ ] Run: `npm run build`

### Step 11: Update Exports

- [ ] Add MCH exports to `src/index.ts` (if exists)
- [ ] Add MCH exports to `src/client/index.ts`
- [ ] Add MCH exports to `src/types/index.ts`
- [ ] Verify all exports are accessible

## Documentation

### Step 12: Update EOE Documentation

- [ ] Add MCH framework section to EOE README
- [ ] Document new RPC methods in EOE API docs
- [ ] Add MCH examples to EOE examples directory
- [ ] Update EOE changelog

## Validation

### Step 13: Functional Validation

- [ ] Test with simple program: H¹ = 0 → lifted H¹ > 0
- [ ] Test layer progression: All 9 layers applied
- [ ] Test Merkaba primitives: All 21 primitives integrated
- [ ] Test octonionic closure: β₃ and β₇ > 0 at layer 9
- [ ] Test chiral transformation: S⁷² × S³² structure

### Step 14: Performance Validation

- [ ] Measure ascent time for small programs (< 1s)
- [ ] Measure ascent time for medium programs (< 5s)
- [ ] Measure ascent time for large programs (< 30s)
- [ ] Verify no memory leaks
- [ ] Verify RPC timeout handling

## Final Steps

### Step 15: Cleanup

- [ ] Remove temporary test files
- [ ] Remove debug logging
- [ ] Verify all tests pass
- [ ] Update version numbers

### Step 16: Deployment

- [ ] Tag release in EOE repository
- [ ] Update Merkaba-Metatron to use new EOE version
- [ ] Update documentation links
- [ ] Announce integration complete

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Racket module won't compile | Check imports, verify all dependencies |
| RPC calls timeout | Check server is running, verify port |
| Serialization errors | Check JSON format, verify types |
| Type mismatches | Check TypeScript/Racket type alignment |

### Getting Help

- Review `docs/MCH-INTEGRATION-ARCHITECTURE.md`
- Check `racket-modules/rpc-handlers.md` for RPC specs
- Review `src/tests/mch-framework.test.ts` for examples
- Check EOE server logs for errors

## Success Criteria

- [ ] All Racket modules compile without errors
- [ ] All RPC handlers respond correctly
- [ ] All TypeScript tests pass
- [ ] H¹ Zero Problem is solved (lifted H¹ > 0)
- [ ] Octonionic closure reaches layer 9
- [ ] All 21 Merkaba primitives are integrated
- [ ] Documentation is complete and accurate

---

**Integration Date**: _______________  
**Completed By**: _______________  
**EOE Version**: _______________  
**MCH Version**: 1.0.0

