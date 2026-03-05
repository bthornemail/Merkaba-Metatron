"use strict";
/**
 * Fano Plane - Octonion Multiplication Table
 *
 * The Fano plane PG(2,2) encodes octonion multiplication.
 * Seven points: {e₁, e₂, e₃, e₄, e₅, e₆, e₇}
 * Seven lines, each containing three points.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FANO_LINES = void 0;
exports.findFanoLine = findFanoLine;
exports.getThirdPoint = getThirdPoint;
exports.isCyclicOrder = isCyclicOrder;
exports.fanoMultiply = fanoMultiply;
exports.getAllFanoPoints = getAllFanoPoints;
/**
 * The seven lines of the Fano plane
 */
exports.FANO_LINES = [
    { points: ['e1', 'e2', 'e4'] }, // Line 1
    { points: ['e2', 'e3', 'e5'] }, // Line 2
    { points: ['e3', 'e4', 'e6'] }, // Line 3
    { points: ['e4', 'e5', 'e7'] }, // Line 4
    { points: ['e5', 'e6', 'e1'] }, // Line 5
    { points: ['e6', 'e7', 'e2'] }, // Line 6
    { points: ['e7', 'e1', 'e3'] }, // Line 7
];
/**
 * Find the Fano line containing both points
 */
function findFanoLine(ei, ej) {
    for (const line of exports.FANO_LINES) {
        if (line.points.includes(ei) && line.points.includes(ej)) {
            return line;
        }
    }
    return null;
}
/**
 * Get the third point on a Fano line given two points
 */
function getThirdPoint(line, ei, ej) {
    for (const point of line.points) {
        if (point !== ei && point !== ej) {
            return point;
        }
    }
    throw new Error(`Invalid Fano line: ${line.points.join(', ')}`);
}
/**
 * Check if three points are in cyclic order on a Fano line
 */
function isCyclicOrder(a, b, c, line) {
    const indices = line.points.map((p, idx) => ({ point: p, idx }));
    const idxA = indices.find(x => x.point === a)?.idx ?? -1;
    const idxB = indices.find(x => x.point === b)?.idx ?? -1;
    const idxC = indices.find(x => x.point === c)?.idx ?? -1;
    if (idxA === -1 || idxB === -1 || idxC === -1) {
        return false;
    }
    // Check if b follows a in cyclic order
    return ((idxA + 1) % 3) === idxB;
}
/**
 * Multiply two Fano points using the Fano plane multiplication rules
 * Returns the result point and its sign (true = positive, false = negative)
 */
function fanoMultiply(ei, ej) {
    if (ei === ej) {
        // e_i * e_i = -1 (represented as negative identity)
        return { point: 'e1', sign: false };
    }
    const line = findFanoLine(ei, ej);
    if (!line) {
        throw new Error(`Points ${ei} and ${ej} are not on the same Fano line`);
    }
    const k = getThirdPoint(line, ei, ej);
    const isCyclic = isCyclicOrder(ei, ej, k, line);
    return {
        point: k,
        sign: isCyclic
    };
}
/**
 * Get all Fano points
 */
function getAllFanoPoints() {
    return ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'];
}
//# sourceMappingURL=fano-plane.js.map