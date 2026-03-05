/**
 * Fano Plane - Octonion Multiplication Table
 *
 * The Fano plane PG(2,2) encodes octonion multiplication.
 * Seven points: {e₁, e₂, e₃, e₄, e₅, e₆, e₇}
 * Seven lines, each containing three points.
 */
export type FanoPoint = 'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'e6' | 'e7';
export interface FanoLine {
    points: [FanoPoint, FanoPoint, FanoPoint];
}
/**
 * The seven lines of the Fano plane
 */
export declare const FANO_LINES: FanoLine[];
/**
 * Find the Fano line containing both points
 */
export declare function findFanoLine(ei: FanoPoint, ej: FanoPoint): FanoLine | null;
/**
 * Get the third point on a Fano line given two points
 */
export declare function getThirdPoint(line: FanoLine, ei: FanoPoint, ej: FanoPoint): FanoPoint;
/**
 * Check if three points are in cyclic order on a Fano line
 */
export declare function isCyclicOrder(a: FanoPoint, b: FanoPoint, c: FanoPoint, line: FanoLine): boolean;
/**
 * Multiply two Fano points using the Fano plane multiplication rules
 * Returns the result point and its sign (true = positive, false = negative)
 */
export declare function fanoMultiply(ei: FanoPoint, ej: FanoPoint): {
    point: FanoPoint;
    sign: boolean;
};
/**
 * Get all Fano points
 */
export declare function getAllFanoPoints(): FanoPoint[];
//# sourceMappingURL=fano-plane.d.ts.map