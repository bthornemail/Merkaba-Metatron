/**
 * Octonion Algebra Operations
 *
 * Octonions are 8-dimensional normed division algebras.
 * General form: q = a₀·1 + a₁e₁ + a₂e₂ + ... + a₇e₇
 *
 * Properties:
 * - Non-commutative
 * - Non-associative
 * - Multiplication defined by Fano plane
 */
import { FanoPoint } from './fano-plane';
export interface Octonion {
    a0: number;
    a1: number;
    a2: number;
    a3: number;
    a4: number;
    a5: number;
    a6: number;
    a7: number;
}
/**
 * Create an octonion from components
 */
export declare function makeOctonion(a0: number, a1: number, a2: number, a3: number, a4: number, a5: number, a6: number, a7: number): Octonion;
/**
 * Create zero octonion
 */
export declare function zeroOctonion(): Octonion;
/**
 * Create identity octonion (1)
 */
export declare function identityOctonion(): Octonion;
/**
 * Create octonion from Fano point (unit imaginary)
 */
export declare function fanoPointToOctonion(point: FanoPoint): Octonion;
/**
 * Compute norm (magnitude) of octonion
 */
export declare function octonionNorm(o: Octonion): number;
/**
 * Normalize octonion to unit octonion
 */
export declare function normalizeOctonion(o: Octonion): Octonion;
/**
 * Multiply two octonions using Fano plane rules
 *
 * Full multiplication formula:
 * (a₀ + Σaᵢeᵢ)(b₀ + Σbⱼeⱼ) = a₀b₀ - Σaᵢbᵢ + a₀(Σbⱼeⱼ) + b₀(Σaᵢeᵢ) + Σᵢⱼaᵢbⱼ(eᵢeⱼ)
 *
 * Where eᵢeⱼ is computed via Fano plane
 */
export declare function octonionMultiply(o1: Octonion, o2: Octonion): Octonion;
/**
 * Add two octonions
 */
export declare function octonionAdd(o1: Octonion, o2: Octonion): Octonion;
/**
 * Scale octonion by scalar
 */
export declare function octonionScale(o: Octonion, scalar: number): Octonion;
/**
 * Extract quaternion part (first 4 components: real + e1, e2, e3)
 */
export declare function quaternionPart(o: Octonion): {
    w: number;
    x: number;
    y: number;
    z: number;
};
/**
 * Convert octonion to array
 */
export declare function octonionToArray(o: Octonion): number[];
/**
 * Create octonion from array
 */
export declare function arrayToOctonion(arr: number[]): Octonion;
/**
 * Alias for octonionAdd (for consistency)
 */
export declare function addOctonions(o1: Octonion, o2: Octonion): Octonion;
/**
 * Alias for octonionScale (for consistency)
 */
export declare function scaleOctonion(o: Octonion, scalar: number): Octonion;
/**
 * Compute distance between two octonions
 */
export declare function octonionDistance(o1: Octonion, o2: Octonion): number;
//# sourceMappingURL=octonions.d.ts.map