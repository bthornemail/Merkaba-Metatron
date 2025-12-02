/**
 * Advanced Geometric Operations
 * 
 * Implement truncate, dual, and snub operations for polyhedra transformations
 * These operations correspond to octonion multiplication via Fano plane
 */

import { PolyhedronData, getPolyhedronData } from './polyhedra-data';
import { fanoMultiply, FanoPoint } from './fano-plane';
import { Octonion, makeOctonion, octonionMultiply } from './octonions';
import * as THREE from 'three';

export type GeometricOperation = 'truncate' | 'dual' | 'snub' | 'rectify';

/**
 * Truncation: Replace each vertex with a face
 * Corresponds to e₁ · Poly(P) in octonion algebra
 */
export function truncatePolyhedron(data: PolyhedronData, truncationRatio: number = 0.5): PolyhedronData {
  // Truncation cuts off vertices, creating new faces
  // For each vertex, create a new face by cutting off the vertex
  const newVertices: number[][] = [];
  const newFaces: number[][] = [];
  
  // For each face, truncate at vertices
  for (const face of data.faces) {
    for (let i = 0; i < face.length; i++) {
      const v1 = data.vertices[face[i]];
      const v2 = data.vertices[face[(i + 1) % face.length]];
      
      // Create truncated vertex (move inward along edge)
      const truncated = [
        v1[0] * (1 - truncationRatio) + v2[0] * truncationRatio,
        v1[1] * (1 - truncationRatio) + v2[1] * truncationRatio,
        v1[2] * (1 - truncationRatio) + v2[2] * truncationRatio
      ];
      
      newVertices.push(truncated);
    }
  }
  
  // Remove duplicates and create new faces
  const uniqueVertices = removeDuplicateVertices(newVertices);
  
  return {
    name: `truncated-${data.name}`,
    vertices: uniqueVertices,
    edges: generateEdgesFromVertices(uniqueVertices),
    faces: generateFacesFromVertices(uniqueVertices),
    vertexCount: uniqueVertices.length,
    edgeCount: 0, // Will be computed
    faceCount: 0, // Will be computed
    symmetryGroup: data.symmetryGroup
  };
}

/**
 * Dual: Exchange vertices ↔ faces
 * Corresponds to e₂ · Poly(P) in octonion algebra
 */
export function dualPolyhedron(data: PolyhedronData): PolyhedronData {
  // Dual: vertices become face centers, faces become vertices
  const newVertices: number[][] = [];
  
  // Compute face centers (these become new vertices)
  for (const face of data.faces) {
    const center = [0, 0, 0];
    for (const vi of face) {
      center[0] += data.vertices[vi][0];
      center[1] += data.vertices[vi][1];
      center[2] += data.vertices[vi][2];
    }
    const len = face.length;
    center[0] /= len;
    center[1] /= len;
    center[2] /= len;
    
    // Normalize to unit sphere
    const norm = Math.sqrt(center[0]**2 + center[1]**2 + center[2]**2);
    newVertices.push([center[0]/norm, center[1]/norm, center[2]/norm]);
  }
  
  // New faces correspond to old vertices
  // Each old vertex had multiple faces, those become a new face
  const newFaces: number[][] = [];
  const vertexToFaces = new Map<number, number[]>();
  
  data.faces.forEach((face, faceIdx) => {
    for (const vi of face) {
      if (!vertexToFaces.has(vi)) {
        vertexToFaces.set(vi, []);
      }
      vertexToFaces.get(vi)!.push(faceIdx);
    }
  });
  
  // Create faces from vertex-face associations
  for (const [_, faceIndices] of vertexToFaces) {
    newFaces.push(faceIndices);
  }
  
  return {
    name: `dual-${data.name}`,
    vertices: newVertices,
    edges: generateEdgesFromVertices(newVertices),
    faces: newFaces,
    vertexCount: newVertices.length,
    edgeCount: 0,
    faceCount: newFaces.length,
    symmetryGroup: data.symmetryGroup
  };
}

/**
 * Snub: Create chiral version (twist + truncate)
 * Corresponds to e₄ · Poly(P) in octonion algebra (since e₁ · e₂ = e₄)
 */
export function snubPolyhedron(data: PolyhedronData, chirality: 'left' | 'right' = 'right'): PolyhedronData {
  // Snub operation: truncate + twist
  const truncated = truncatePolyhedron(data, 0.3);
  
  // Apply chiral twist (rotate faces)
  const twistAngle = chirality === 'right' ? Math.PI / 6 : -Math.PI / 6;
  const twistedVertices = truncated.vertices.map(v => {
    // Rotate around z-axis
    const x = v[0] * Math.cos(twistAngle) - v[1] * Math.sin(twistAngle);
    const y = v[0] * Math.sin(twistAngle) + v[1] * Math.cos(twistAngle);
    return [x, y, v[2]];
  });
  
  return {
    name: `snub-${data.name}`,
    vertices: twistedVertices,
    edges: generateEdgesFromVertices(twistedVertices),
    faces: truncated.faces,
    vertexCount: twistedVertices.length,
    edgeCount: 0,
    faceCount: truncated.faces.length,
    symmetryGroup: `${data.symmetryGroup} (chiral)`
  };
}

/**
 * Rectify: Truncate to midpoints (special case of truncation)
 */
export function rectifyPolyhedron(data: PolyhedronData): PolyhedronData {
  return truncatePolyhedron(data, 0.5);
}

/**
 * Apply geometric operation via octonion multiplication
 */
export function applyGeometricOperation(
  polyhedronName: string,
  operation: GeometricOperation,
  fanoPoint?: FanoPoint
): PolyhedronData | null {
  const data = getPolyhedronData(polyhedronName);
  if (!data) return null;
  
  // Map operation to Fano point if not provided
  if (!fanoPoint) {
    switch (operation) {
      case 'truncate': fanoPoint = 'e1'; break;
      case 'dual': fanoPoint = 'e2'; break;
      case 'snub': fanoPoint = 'e4'; break; // e1 · e2 = e4
      case 'rectify': fanoPoint = 'e1'; break;
    }
  }
  
  // Apply operation
  switch (operation) {
    case 'truncate':
      return truncatePolyhedron(data);
    case 'dual':
      return dualPolyhedron(data);
    case 'snub':
      return snubPolyhedron(data);
    case 'rectify':
      return rectifyPolyhedron(data);
    default:
      return data;
  }
}

/**
 * Helper: Remove duplicate vertices
 */
function removeDuplicateVertices(vertices: number[][], tolerance: number = 0.001): number[][] {
  const unique: number[][] = [];
  const seen = new Set<string>();
  
  for (const v of vertices) {
    const key = `${Math.round(v[0]/tolerance)}-${Math.round(v[1]/tolerance)}-${Math.round(v[2]/tolerance)}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(v);
    }
  }
  
  return unique;
}

/**
 * Helper: Generate edges from vertices
 */
function generateEdgesFromVertices(vertices: number[][]): number[][] {
  const edges: number[][] = [];
  const maxDist = 1.5; // Threshold for edge connection
  
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const dx = vertices[i][0] - vertices[j][0];
      const dy = vertices[i][1] - vertices[j][1];
      const dz = vertices[i][2] - vertices[j][2];
      const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
      
      if (dist < maxDist) {
        edges.push([i, j]);
      }
    }
  }
  
  return edges;
}

/**
 * Helper: Generate faces from vertices (convex hull approximation)
 */
function generateFacesFromVertices(vertices: number[][]): number[][] {
  // Simplified: return empty for now, would need proper convex hull algorithm
  // For production, use a library like quickhull3d
  return [];
}

/**
 * Convert polyhedron data to Three.js BufferGeometry
 */
export function polyhedronDataToGeometry(data: PolyhedronData): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  
  // Convert vertices to Float32Array
  const positions = new Float32Array(data.vertices.length * 3);
  for (let i = 0; i < data.vertices.length; i++) {
    positions[i * 3] = data.vertices[i][0];
    positions[i * 3 + 1] = data.vertices[i][1];
    positions[i * 3 + 2] = data.vertices[i][2];
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  // Generate indices from faces
  const indices: number[] = [];
  for (const face of data.faces) {
    // Triangulate face (fan triangulation)
    for (let i = 1; i < face.length - 1; i++) {
      indices.push(face[0], face[i], face[i + 1]);
    }
  }
  
  if (indices.length > 0) {
    geometry.setIndex(indices);
  } else {
    // Fallback: use convex hull or point cloud
    geometry.computeVertexNormals();
  }
  
  return geometry;
}

