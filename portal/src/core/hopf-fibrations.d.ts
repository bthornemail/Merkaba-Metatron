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
import { Octonion } from './octonions';
export interface Quaternion {
    w: number;
    x: number;
    y: number;
    z: number;
}
export interface Complex {
    re: number;
    im: number;
}
/**
 * Project S⁷ → S⁴ (octonion to quaternion)
 *
 * This is the quaternionic Hopf fibration.
 * Extracts the quaternion part from an octonion.
 */
export declare function hopfS7ToS4(octonion: Octonion): Quaternion;
/**
 * Project S³ → S² (quaternion to complex)
 *
 * This is the classical Hopf fibration.
 * Projects quaternion to complex plane.
 */
export declare function hopfS3ToS2(quaternion: Quaternion): Complex;
/**
 * Project S¹ → S⁰ (complex to real)
 *
 * Projects complex number to real axis (two points: positive/negative)
 */
export declare function hopfS1ToS0(complex: Complex): number;
/**
 * Project octonion through full chain: S⁷ → S⁴ → S² → S⁰
 */
export declare function hopfProjectFull(octonion: Octonion): number;
/**
 * Compositional: Real → Complex
 */
export declare function realToComplex(real: number): Complex;
/**
 * Compositional: Complex → Quaternion
 */
export declare function complexToQuaternion(complex: Complex): Quaternion;
/**
 * Compositional: Quaternion → Octonion
 */
export declare function quaternionToOctonion(quaternion: Quaternion): Octonion;
/**
 * Projective completion: Point → ∞
 *
 * Represents the addition of point at infinity (projective closure)
 */
export declare function projectiveCompletion(point: number): number;
/**
 * All 9 Hopf fibrations as a list
 */
export declare const HOPF_FIBRATIONS: {
    name: string;
    description: string;
}[];
//# sourceMappingURL=hopf-fibrations.d.ts.map