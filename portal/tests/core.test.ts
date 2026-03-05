/**
 * Unit Tests for Core Logos Components
 */

import { describe, it, expect } from '@jest/globals';
import { fanoMultiply, FanoPoint } from '../src/core/fano-plane';
import { octonionMultiply, makeOctonion, normalizeOctonion } from '../src/core/octonions';
import { hopfS7ToS4 } from '../src/core/hopf-fibrations';
import { Ket, basisKet, uniformKet } from '../src/core/quantum';
import { measureRegime, constantToKet } from '../src/core/universal-constants';
import { wordToFano, parseGeometricCommand } from '../src/core/wordnet-mapper';

describe('Fano Plane', () => {
  it('should multiply e1 and e2 to get e4', () => {
    const result = fanoMultiply('e1', 'e2');
    expect(result.point).toBe('e4');
    expect(result.sign).toBe(true);
  });

  it('should handle e_i * e_i = -1', () => {
    const result = fanoMultiply('e1', 'e1');
    expect(result.point).toBe('e1');
    expect(result.sign).toBe(false);
  });
});

describe('Octonions', () => {
  it('should create octonion', () => {
    const o = makeOctonion(1, 0, 0, 0, 0, 0, 0, 0);
    expect(o.a0).toBe(1);
    expect(o.a1).toBe(0);
  });

  it('should normalize octonion', () => {
    const o = makeOctonion(2, 0, 0, 0, 0, 0, 0, 0);
    const normalized = normalizeOctonion(o);
    expect(normalized.a0).toBeCloseTo(1, 5);
  });
});

describe('Hopf Fibrations', () => {
  it('should project octonion to quaternion', () => {
    const oct = makeOctonion(1, 2, 3, 4, 5, 6, 7, 8);
    const quat = hopfS7ToS4(oct);
    expect(quat.w).toBe(1);
    expect(quat.x).toBe(2);
    expect(quat.y).toBe(3);
    expect(quat.z).toBe(4);
  });
});

describe('Quantum Kets', () => {
  it('should create basis ket', () => {
    const ket = basisKet(0);
    expect(ket.getAmplitude(0).re).toBe(1);
    expect(ket.getAmplitude(1).re).toBe(0);
  });

  it('should normalize ket', () => {
    const ket = new Ket([2, 0, 0, 0, 0, 0, 0, 0]);
    const normalized = ket.normalize();
    expect(normalized.norm()).toBeCloseTo(1, 5);
  });
});

describe('Universal Constants', () => {
  it('should convert constant to ket', () => {
    const ket = constantToKet('c');
    expect(ket.getAmplitude(1).re).toBe(1);
  });

  it('should measure regime', () => {
    const ket = basisKet(1); // e2 = Planck constant
    const regime = measureRegime(ket);
    expect(regime).toBe('quantum');
  });
});

describe('WordNet Mapper', () => {
  it('should map word to Fano point', () => {
    const point = wordToFano('cube');
    expect(['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7']).toContain(point);
  });

  it('should parse geometric command', () => {
    const command = parseGeometricCommand('create a golden snubbed dodecahedron');
    expect(command.operation).toBe('create');
    expect(command.target).toBe('dodecahedron');
    expect(command.attributes).toContain('golden');
  });
});



