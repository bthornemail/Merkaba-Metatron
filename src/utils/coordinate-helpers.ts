/**
 * Coordinate Transformation Helpers
 * 
 * Utility functions for coordinate transformations, dimension inference,
 * and geometric operations used across the framework.
 */

import { E8Point } from '../types/eoe-types';
import { NSpherePoint } from '../projectors/nsphere-projector';
import { Dimension } from '../transformers/bqf-transformer';

/**
 * Infer dimension from coordinate object
 */
export function inferDimension(coords: Record<string, number>): Dimension {
  const keys = Object.keys(coords);
  
  if (keys.includes('t') || keys.includes('w')) return '4D';
  if (keys.includes('z')) return '3D';
  if (keys.includes('y')) return '2D';
  if (keys.includes('x')) return '1D';
  if (keys.includes('value') || Object.keys(coords).length === 1) return '0D';
  
  // Count dimensions
  const dimCount = keys.length;
  if (dimCount >= 7) return '7D';
  if (dimCount >= 6) return '6D';
  if (dimCount >= 5) return '5D';
  if (dimCount >= 4) return '4D';
  if (dimCount >= 3) return '3D';
  if (dimCount >= 2) return '2D';
  if (dimCount >= 1) return '1D';
  
  return '0D';
}

/**
 * Normalize coordinates to array format
 */
export function coordsToArray(coords: Record<string, number>, dimension?: Dimension): number[] {
  const dim = dimension || inferDimension(coords);
  
  switch (dim) {
    case '0D':
      return [coords.value || 0];
    case '1D':
      return [coords.x || 0];
    case '2D':
      return [coords.x || 0, coords.y || 0];
    case '3D':
      return [coords.x || 0, coords.y || 0, coords.z || 0];
    case '4D':
      return [coords.w || 0, coords.x || 0, coords.y || 0, coords.z || 0, coords.t || 0];
    case '5D':
      return [
        coords.w || 0, coords.x || 0, coords.y || 0, coords.z || 0,
        coords.t || 0, coords.u || 0
      ];
    case '6D':
      return [
        coords.w || 0, coords.x || 0, coords.y || 0, coords.z || 0,
        coords.t || 0, coords.u || 0, coords.v || 0
      ];
    case '7D':
      return [
        coords.w || 0, coords.x || 0, coords.y || 0, coords.z || 0,
        coords.t || 0, coords.u || 0, coords.v || 0, coords.s || 0
      ];
    default:
      return Object.values(coords);
  }
}

/**
 * Convert array to coordinate object
 */
export function arrayToCoords(arr: number[], dimension: Dimension): Record<string, number> {
  switch (dimension) {
    case '0D':
      return { value: arr[0] || 0 };
    case '1D':
      return { x: arr[0] || 0 };
    case '2D':
      return { x: arr[0] || 0, y: arr[1] || 0 };
    case '3D':
      return { x: arr[0] || 0, y: arr[1] || 0, z: arr[2] || 0 };
    case '4D':
      return {
        w: arr[0] || 0,
        x: arr[1] || 0,
        y: arr[2] || 0,
        z: arr[3] || 0,
        t: arr[4] || 0
      };
    case '5D':
      return {
        w: arr[0] || 0,
        x: arr[1] || 0,
        y: arr[2] || 0,
        z: arr[3] || 0,
        t: arr[4] || 0,
        u: arr[5] || 0
      };
    case '6D':
      return {
        w: arr[0] || 0,
        x: arr[1] || 0,
        y: arr[2] || 0,
        z: arr[3] || 0,
        t: arr[4] || 0,
        u: arr[5] || 0,
        v: arr[6] || 0
      };
    case '7D':
      return {
        w: arr[0] || 0,
        x: arr[1] || 0,
        y: arr[2] || 0,
        z: arr[3] || 0,
        t: arr[4] || 0,
        u: arr[5] || 0,
        v: arr[6] || 0,
        s: arr[7] || 0
      };
    default:
      const result: Record<string, number> = {};
      arr.forEach((val, i) => {
        result[`coord${i}`] = val;
      });
      return result;
  }
}

/**
 * Compute Euclidean norm of coordinates
 */
export function computeNorm(coords: number[]): number {
  return Math.sqrt(coords.reduce((sum, val) => sum + val * val, 0));
}

/**
 * Normalize coordinates to unit vector
 */
export function normalize(coords: number[]): number[] {
  const norm = computeNorm(coords);
  if (norm === 0) return coords;
  return coords.map(val => val / norm);
}

/**
 * Pad coordinates to target dimension
 */
export function padToDimension(coords: number[], targetDim: number): number[] {
  const current = coords.length;
  if (current >= targetDim) return coords.slice(0, targetDim);
  
  const padded = [...coords];
  for (let i = current; i < targetDim; i++) {
    padded.push(0);
  }
  return padded;
}

/**
 * Extract coordinates from E8 point
 */
export function e8ToArray(e8Point: E8Point): number[] {
  return e8Point.coords;
}

/**
 * Convert E8 point to coordinate object
 */
export function e8ToCoords(e8Point: E8Point): Record<string, number> {
  return {
    x: e8Point.coords[0],
    y: e8Point.coords[1],
    z: e8Point.coords[2],
    w: e8Point.coords[3],
    t: e8Point.coords[4],
    u: e8Point.coords[5],
    v: e8Point.coords[6],
    s: e8Point.coords[7]
  };
}

/**
 * Convert n-sphere point to coordinate object
 */
export function nSphereToCoords(nSphere: NSpherePoint): Record<string, number> {
  const result: Record<string, number> = {};
  nSphere.coords.forEach((val, i) => {
    const key = i === 0 ? 'x' : i === 1 ? 'y' : i === 2 ? 'z' : `coord${i}`;
    result[key] = val;
  });
  return result;
}

/**
 * Compute distance between two coordinate arrays
 */
export function distance(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Dimension mismatch: ${a.length} vs ${b.length}`);
  }
  
  const sumSq = a.reduce((sum, val, i) => {
    const diff = val - (b[i] || 0);
    return sum + diff * diff;
  }, 0);
  
  return Math.sqrt(sumSq);
}

/**
 * Interpolate between two coordinate arrays
 */
export function interpolate(a: number[], b: number[], t: number): number[] {
  if (a.length !== b.length) {
    throw new Error(`Dimension mismatch: ${a.length} vs ${b.length}`);
  }
  
  const clampedT = Math.max(0, Math.min(1, t));
  return a.map((val, i) => val + (b[i] - val) * clampedT);
}

/**
 * Validate dimension consistency
 */
export function validateDimension(
  coords: number[] | Record<string, number>,
  expectedDim: Dimension
): boolean {
  const dimMap: Record<Dimension, number> = {
    '0D': 1,
    '1D': 1,
    '2D': 2,
    '3D': 3,
    '4D': 5,
    '5D': 6,
    '6D': 7,
    '7D': 8
  };
  
  const expectedLength = dimMap[expectedDim];
  
  if (Array.isArray(coords)) {
    return coords.length === expectedLength;
  } else {
    const inferred = inferDimension(coords);
    return inferred === expectedDim;
  }
}

/**
 * Get dimension number from Dimension type
 */
export function dimensionToNumber(dim: Dimension): number {
  const dimMap: Record<Dimension, number> = {
    '0D': 0,
    '1D': 1,
    '2D': 2,
    '3D': 3,
    '4D': 4,
    '5D': 5,
    '6D': 6,
    '7D': 7
  };
  return dimMap[dim];
}

/**
 * Get Dimension type from number
 */
export function numberToDimension(n: number): Dimension {
  if (n < 0 || n > 7) {
    throw new Error(`Invalid dimension number: ${n}`);
  }
  const dims: Dimension[] = ['0D', '1D', '2D', '3D', '4D', '5D', '6D', '7D'];
  return dims[n];
}

