"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeOctonion = makeOctonion;
exports.zeroOctonion = zeroOctonion;
exports.identityOctonion = identityOctonion;
exports.fanoPointToOctonion = fanoPointToOctonion;
exports.octonionNorm = octonionNorm;
exports.normalizeOctonion = normalizeOctonion;
exports.octonionMultiply = octonionMultiply;
exports.octonionAdd = octonionAdd;
exports.octonionScale = octonionScale;
exports.quaternionPart = quaternionPart;
exports.octonionToArray = octonionToArray;
exports.arrayToOctonion = arrayToOctonion;
exports.addOctonions = addOctonions;
exports.scaleOctonion = scaleOctonion;
exports.octonionDistance = octonionDistance;
const fano_plane_1 = require("./fano-plane");
/**
 * Create an octonion from components
 */
function makeOctonion(a0, a1, a2, a3, a4, a5, a6, a7) {
    return { a0, a1, a2, a3, a4, a5, a6, a7 };
}
/**
 * Create zero octonion
 */
function zeroOctonion() {
    return makeOctonion(0, 0, 0, 0, 0, 0, 0, 0);
}
/**
 * Create identity octonion (1)
 */
function identityOctonion() {
    return makeOctonion(1, 0, 0, 0, 0, 0, 0, 0);
}
/**
 * Create octonion from Fano point (unit imaginary)
 */
function fanoPointToOctonion(point) {
    switch (point) {
        case 'e1': return makeOctonion(0, 1, 0, 0, 0, 0, 0, 0);
        case 'e2': return makeOctonion(0, 0, 1, 0, 0, 0, 0, 0);
        case 'e3': return makeOctonion(0, 0, 0, 1, 0, 0, 0, 0);
        case 'e4': return makeOctonion(0, 0, 0, 0, 1, 0, 0, 0);
        case 'e5': return makeOctonion(0, 0, 0, 0, 0, 1, 0, 0);
        case 'e6': return makeOctonion(0, 0, 0, 0, 0, 0, 1, 0);
        case 'e7': return makeOctonion(0, 0, 0, 0, 0, 0, 0, 1);
    }
}
/**
 * Compute norm (magnitude) of octonion
 */
function octonionNorm(o) {
    return Math.sqrt(o.a0 * o.a0 +
        o.a1 * o.a1 +
        o.a2 * o.a2 +
        o.a3 * o.a3 +
        o.a4 * o.a4 +
        o.a5 * o.a5 +
        o.a6 * o.a6 +
        o.a7 * o.a7);
}
/**
 * Normalize octonion to unit octonion
 */
function normalizeOctonion(o) {
    const norm = octonionNorm(o);
    if (norm === 0) {
        return identityOctonion();
    }
    return makeOctonion(o.a0 / norm, o.a1 / norm, o.a2 / norm, o.a3 / norm, o.a4 / norm, o.a5 / norm, o.a6 / norm, o.a7 / norm);
}
/**
 * Multiply two octonions using Fano plane rules
 *
 * Full multiplication formula:
 * (a₀ + Σaᵢeᵢ)(b₀ + Σbⱼeⱼ) = a₀b₀ - Σaᵢbᵢ + a₀(Σbⱼeⱼ) + b₀(Σaᵢeᵢ) + Σᵢⱼaᵢbⱼ(eᵢeⱼ)
 *
 * Where eᵢeⱼ is computed via Fano plane
 */
function octonionMultiply(o1, o2) {
    // Real part: a₀b₀ - Σaᵢbᵢ
    const realPart = o1.a0 * o2.a0 -
        (o1.a1 * o2.a1 + o1.a2 * o2.a2 + o1.a3 * o2.a3 +
            o1.a4 * o2.a4 + o1.a5 * o2.a5 + o1.a6 * o2.a6 + o1.a7 * o2.a7);
    // Imaginary parts: a₀(Σbⱼeⱼ) + b₀(Σaᵢeᵢ) + Σᵢⱼaᵢbⱼ(eᵢeⱼ)
    const imagParts = [0, 0, 0, 0, 0, 0, 0];
    const fanoPoints = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'];
    const o1Imag = [o1.a1, o1.a2, o1.a3, o1.a4, o1.a5, o1.a6, o1.a7];
    const o2Imag = [o2.a1, o2.a2, o2.a3, o2.a4, o2.a5, o2.a6, o2.a7];
    // a₀(Σbⱼeⱼ) + b₀(Σaᵢeᵢ)
    for (let i = 0; i < 7; i++) {
        imagParts[i] += o1.a0 * o2Imag[i] + o2.a0 * o1Imag[i];
    }
    // Σᵢⱼaᵢbⱼ(eᵢeⱼ) using Fano multiplication
    for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
            if (i !== j) {
                const { point, sign } = (0, fano_plane_1.fanoMultiply)(fanoPoints[i], fanoPoints[j]);
                const pointIdx = fanoPoints.indexOf(point);
                const product = o1Imag[i] * o2Imag[j];
                imagParts[pointIdx] += sign ? product : -product;
            }
            else {
                // eᵢ * eᵢ = -1, contributes to real part (already handled)
            }
        }
    }
    return makeOctonion(realPart, imagParts[0], imagParts[1], imagParts[2], imagParts[3], imagParts[4], imagParts[5], imagParts[6]);
}
/**
 * Add two octonions
 */
function octonionAdd(o1, o2) {
    return makeOctonion(o1.a0 + o2.a0, o1.a1 + o2.a1, o1.a2 + o2.a2, o1.a3 + o2.a3, o1.a4 + o2.a4, o1.a5 + o2.a5, o1.a6 + o2.a6, o1.a7 + o2.a7);
}
/**
 * Scale octonion by scalar
 */
function octonionScale(o, scalar) {
    return makeOctonion(o.a0 * scalar, o.a1 * scalar, o.a2 * scalar, o.a3 * scalar, o.a4 * scalar, o.a5 * scalar, o.a6 * scalar, o.a7 * scalar);
}
/**
 * Extract quaternion part (first 4 components: real + e1, e2, e3)
 */
function quaternionPart(o) {
    return {
        w: o.a0,
        x: o.a1,
        y: o.a2,
        z: o.a3
    };
}
/**
 * Convert octonion to array
 */
function octonionToArray(o) {
    return [o.a0, o.a1, o.a2, o.a3, o.a4, o.a5, o.a6, o.a7];
}
/**
 * Create octonion from array
 */
function arrayToOctonion(arr) {
    return makeOctonion(arr[0] || 0, arr[1] || 0, arr[2] || 0, arr[3] || 0, arr[4] || 0, arr[5] || 0, arr[6] || 0, arr[7] || 0);
}
/**
 * Alias for octonionAdd (for consistency)
 */
function addOctonions(o1, o2) {
    return octonionAdd(o1, o2);
}
/**
 * Alias for octonionScale (for consistency)
 */
function scaleOctonion(o, scalar) {
    return octonionScale(o, scalar);
}
/**
 * Compute distance between two octonions
 */
function octonionDistance(o1, o2) {
    const diff = octonionAdd(o1, octonionScale(o2, -1));
    return octonionNorm(diff);
}
//# sourceMappingURL=octonions.js.map