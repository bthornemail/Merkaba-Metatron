/**
 * MCH Framework Test Suite
 * 
 * Tests for the Unified Merkaba–CST–Hopf Framework
 */

import { describe, it, expect, beforeAll } from '@jest/globals';
import { MCHFrameworkClient } from '../client/mch-framework-client';
import { H1CohomologyClient } from '../client/h1-cohomology-client';
import { MerkabaPrimitive, HopfFibrationType } from '../types/mch-types';

describe('MCH Framework', () => {
  let h1Client: H1CohomologyClient;
  let mchClient: MCHFrameworkClient;

  beforeAll(() => {
    h1Client = new H1CohomologyClient();
    mchClient = new MCHFrameworkClient(h1Client);
  });

  describe('MCH Ascent', () => {
    it('should perform full 9-layer ascent', async () => {
      const program = `
        (define (factorial n)
          (if (= n 0)
              1
              (* n (factorial (- n 1)))))
      `;

      // Mock: In real tests, this would call the Racket server
      // For now, we test the structure
      const result = await mchClient.mchAscend(program, {
        includeAllLayers: true,
        targetClosure: 'octonionic',
        includeChiral: true
      });

      expect(result).toBeDefined();
      expect(result.baseH1).toBeDefined();
      expect(result.liftedH1).toBeDefined();
      expect(result.closureLevel).toBeGreaterThanOrEqual(0);
      expect(result.closureLevel).toBeLessThanOrEqual(9);
      expect(result.merkabaPrimitives.length).toBeGreaterThan(0);
    });

    it('should solve H¹ Zero Problem', async () => {
      // Program with H¹ = 0 (sparse topology)
      const program = `
        (define (simple x) x)
      `;

      const result = await mchClient.mchAscend(program);

      // After MCH ascent, H¹ should be > 0
      expect(result.baseH1).toBe(0);  // Base is zero
      expect(result.liftedH1).toBeGreaterThan(0);  // Lifted is non-zero
    });

    it('should apply all 21 Merkaba primitives', async () => {
      const program = `
        (define (complex x y z)
          (if (> x 0)
              (complex (- x 1) y z)
              (if (> y 0)
                  (complex x (- y 1) z)
                  z)))
      `;

      const result = await mchClient.mchAscend(program, {
        includeAllLayers: true
      });

      // Should have applied all 21 primitives
      expect(result.merkabaPrimitives.length).toBe(21);
    });

    it('should reach octonionic closure at layer 9', async () => {
      const program = `
        (define (mutual-recursive x)
          (if (> x 0)
              (helper (- x 1))
              x))
        (define (helper x)
          (if (> x 0)
              (mutual-recursive (- x 1))
              x))
      `;

      const result = await mchClient.mchAscend(program, {
        targetClosure: 'octonionic',
        includeChiral: true
      });

      expect(result.closureLevel).toBe(9);
      expect(result.octonionicClosure).toBe(true);
      expect(result.liftedBettiNumbers.beta3).toBeGreaterThan(0);
      expect(result.liftedBettiNumbers.beta7).toBeGreaterThan(0);
    });
  });

  describe('Hopf Lifts', () => {
    it('should apply S³→S² Hopf lift', async () => {
      const program = `(define (test x) x)`;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const liftResult = await mchClient.applyHopfLift(
        baseResult.chainComplex,
        3,  // Layer 3 (Platonic)
        MerkabaPrimitive.TETRAHEDRON
      );

      expect(liftResult.complex).toBeDefined();
      expect(liftResult.bettiChange.beta1).toBe(1);  // +1 to β₁
    });

    it('should apply octonionic Hopf lift at layer 9', async () => {
      const program = `(define (test x) x)`;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const liftResult = await mchClient.applyHopfLift(
        baseResult.chainComplex,
        9,  // Layer 9 (chiral)
        MerkabaPrimitive.SNUB_CUBE
      );

      expect(liftResult.bettiChange.beta1).toBe(-1);  // β₁ collapses
      expect(liftResult.bettiChange.beta3).toBe(1);   // → β₃
      expect(liftResult.bettiChange.beta7).toBe(1);   // → β₇
    });
  });

  describe('Merkaba Primitives', () => {
    it('should add Platonic solid primitive', async () => {
      const program = `(define (test x) x)`;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const result = await mchClient.addMerkabaPrimitive(
        baseResult.chainComplex,
        MerkabaPrimitive.TETRAHEDRON
      );

      expect(result).toBeDefined();
    });

    it('should handle chiral primitives', async () => {
      const program = `(define (test x) x)`;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const result = await mchClient.addMerkabaPrimitive(
        baseResult.chainComplex,
        MerkabaPrimitive.SNUB_CUBE
      );

      expect(result).toBeDefined();
    });
  });

  describe('Octonionic Closure', () => {
    it('should compute octonionic closure', async () => {
      const program = `
        (define (recursive x)
          (if (> x 0)
              (recursive (- x 1))
              x))
      `;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const closure = await mchClient.computeOctonionicClosure(
        baseResult.chainComplex
      );

      expect(closure.reached).toBe(true);
      expect(closure.g2Symmetry).toBe(true);
      expect(closure.bettiNumbers.beta3).toBeGreaterThan(0);
      expect(closure.bettiNumbers.beta7).toBeGreaterThan(0);
    });

    it('should encode Fano plane', async () => {
      const program = `(define (test x) x)`;
      const baseResult = await h1Client.computeH1FromCode(program);
      
      const closure = await mchClient.computeOctonionicClosure(
        baseResult.chainComplex
      );

      expect(closure.fanoPlaneEncoding).toBeDefined();
      expect(closure.fanoPlaneEncoding.points.length).toBe(7);
      expect(closure.fanoPlaneEncoding.lines.length).toBe(7);
    });
  });

  describe('Layer-by-Layer Progression', () => {
    it('should track Betti number progression', async () => {
      const program = `
        (define (factorial n)
          (if (= n 0)
              1
              (* n (factorial (- n 1)))))
      `;

      const result = await mchClient.mchAscend(program, {
        includeAllLayers: true
      });

      // Check that Betti numbers increase through layers
      expect(result.layers.length).toBeGreaterThan(0);
      
      // β₁ should increase through Platonic layers (3-7)
      const platonicLayers = result.layers.filter(l => l.layer >= 3 && l.layer <= 7);
      expect(platonicLayers.length).toBe(5);
      
      // Each Platonic layer should add +1 to β₁
      for (const layer of platonicLayers) {
        expect(layer.homologyChange.beta1).toBe(1);
      }
    });

    it('should apply chiral transformation at layer 9', async () => {
      const program = `
        (define (mutual a b)
          (if (> a 0)
              (mutual-helper (- a 1) b)
              b))
        (define (mutual-helper a b)
          (if (> b 0)
              (mutual a (- b 1))
              a))
      `;

      const result = await mchClient.mchAscend(program, {
        targetClosure: 'octonionic',
        includeChiral: true
      });

      const layer9 = result.layers.find(l => l.layer === 9);
      expect(layer9).toBeDefined();
      expect(layer9?.homologyChange.beta1).toBeLessThan(0);  // β₁ collapses
      expect(layer9?.homologyChange.beta3).toBeGreaterThan(0);  // → β₃
      expect(layer9?.homologyChange.beta7).toBeGreaterThan(0);  // → β₇
      
      expect(result.chiralTransformation).toBeDefined();
    });
  });

  describe('Integration with H¹ Calculator', () => {
    it('should use existing H¹ computation as base', async () => {
      const program = `(define (test x) x)`;
      
      // Compute base H¹
      const baseResult = await h1Client.computeH1FromCode(program);
      
      // Perform MCH ascent
      const mchResult = await mchClient.mchAscend(program);
      
      // Base H¹ should match
      expect(mchResult.baseH1).toBe(baseResult.cohomology.h1);
    });

    it('should extend H¹ without breaking existing API', async () => {
      const program = `(define (test x) x)`;
      
      // Existing H¹ API should still work
      const h1Result = await h1Client.computeH1FromCode(program);
      expect(h1Result.cohomology).toBeDefined();
      
      // MCH API should extend it
      const mchResult = await mchClient.mchAscend(program);
      expect(mchResult.baseH1).toBe(h1Result.cohomology.h1);
      expect(mchResult.liftedH1).toBeGreaterThanOrEqual(mchResult.baseH1);
    });
  });
});

