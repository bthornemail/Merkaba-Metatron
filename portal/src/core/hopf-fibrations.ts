/**
 * Hopf Fibrations - Dimensional Projections
 * 
 * Hopf fibrations represent dimensional collapse, analogous to quantum measurement.
 * They project from higher-dimensional spaces to lower-dimensional ones.
 * 
 * Classical fibrations:
 * - S¹ → S⁰ (circle to two points)
 * - S³ → S² (Hopf fibration, fibers are circles)
 * - S⁷ → S⁴ (quaternionic Hopf, fibers are 3-spheres)
 * - S¹⁵ → S⁸ (octonionic Hopf, not a fiber bundle)
 * 
 * Compositional fibrations:
 * - ℝ → ℂ (real to complex)
 * - ℂ → ℍ (complex to quaternion)
 * - ℍ → 𝕆 (quaternion to octonion)
 */

import { Octonion, quaternionPart } from './octonions';

export interface Quaternion {
  w: number;  // Real part
  x: number;  // i coefficient
  y: number;  // j coefficient
  z: number;  // k coefficient
}

export interface Complex {
  re: number;  // Real part
  im: number;  // Imaginary part
}

/**
 * Project S⁷ → S⁴ (octonion to quaternion)
 * 
 * This is the quaternionic Hopf fibration.
 * Extracts the quaternion part from an octonion.
 */
export function hopfS7ToS4(octonion: Octonion): Quaternion {
  return quaternionPart(octonion);
}

/**
 * Project S³ → S² (quaternion to complex)
 * 
 * This is the classical Hopf fibration.
 * Projects quaternion to complex plane.
 */
export function hopfS3ToS2(quaternion: Quaternion): Complex {
  // Project to complex plane (w + xi)
  const norm = Math.sqrt(
    quaternion.w * quaternion.w +
    quaternion.x * quaternion.x +
    quaternion.y * quaternion.y +
    quaternion.z * quaternion.z
  );
  
  if (norm === 0) {
    return { re: 0, im: 0 };
  }
  
  // Stereographic projection to complex plane
  const denom = 1 - quaternion.z / norm;
  if (Math.abs(denom) < 1e-10) {
    return { re: 0, im: 0 };
  }
  
  return {
    re: (quaternion.w / norm) / denom,
    im: (quaternion.x / norm) / denom
  };
}

/**
 * Project S¹ → S⁰ (complex to real)
 * 
 * Projects complex number to real axis (two points: positive/negative)
 */
export function hopfS1ToS0(complex: Complex): number {
  // Project to real axis
  return complex.re;
}

/**
 * Project octonion through full chain: S⁷ → S⁴ → S² → S⁰
 */
export function hopfProjectFull(octonion: Octonion): number {
  const quaternion = hopfS7ToS4(octonion);
  const complex = hopfS3ToS2(quaternion);
  return hopfS1ToS0(complex);
}

/**
 * Compositional: Real → Complex
 */
export function realToComplex(real: number): Complex {
  return { re: real, im: 0 };
}

/**
 * Compositional: Complex → Quaternion
 */
export function complexToQuaternion(complex: Complex): Quaternion {
  return {
    w: complex.re,
    x: complex.im,
    y: 0,
    z: 0
  };
}

/**
 * Compositional: Quaternion → Octonion
 */
export function quaternionToOctonion(quaternion: Quaternion): Octonion {
  return {
    a0: quaternion.w,
    a1: quaternion.x,
    a2: quaternion.y,
    a3: quaternion.z,
    a4: 0,
    a5: 0,
    a6: 0,
    a7: 0
  };
}

/**
 * Projective completion: Point → ∞
 * 
 * Represents the addition of point at infinity (projective closure)
 */
export function projectiveCompletion(point: number): number {
  if (Math.abs(point) < 1e-10) {
    return Infinity;
  }
  return 1 / point;
}

/**
 * All 9 Hopf fibrations as a list
 */
export const HOPF_FIBRATIONS = [
  { name: 'S0 → S0', description: '0D → 0D (trivial)' },
  { name: 'S1 → S0', description: '1D → 0D (circle to point)' },
  { name: 'S3 → S2', description: '3D → 2D (Hopf fibration)' },
  { name: 'S7 → S4', description: '7D → 4D (Quaternionic Hopf)' },
  { name: 'S15 → S8', description: '15D → 8D (Octonionic Hopf, non-fiber bundle)' },
  { name: 'ℝ → ℂ', description: 'Real to complex' },
  { name: 'ℂ → ℍ', description: 'Complex to quaternion' },
  { name: 'ℍ → 𝕆', description: 'Quaternion to octonion' },
  { name: 'point → ∞', description: 'Projective completion' },
];



