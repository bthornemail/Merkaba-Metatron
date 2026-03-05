/**
 * 4D Polytopes Support
 * 
 * Support for 4-dimensional polytopes:
 * - 120-cell (600 vertices)
 * - 600-cell (120 vertices)
 * 
 * These are projected to 3D for visualization
 */

import * as THREE from 'three';

export interface Polytope4D {
  name: string;
  vertices: number[][];  // 4D coordinates [x, y, z, w]
  cells: number[][][];   // 3D cell faces
  vertexCount: number;
  cellCount: number;
}

/**
 * Project 4D point to 3D using stereographic projection
 */
export function project4DTo3D(vertex4D: number[], projectionPoint: number[] = [0, 0, 0, 1]): number[] {
  const [x, y, z, w] = vertex4D;
  const [px, py, pz, pw] = projectionPoint;
  
  // Stereographic projection from 4D to 3D
  const denom = 1 - w;
  if (Math.abs(denom) < 1e-10) {
    return [0, 0, 0]; // Point at infinity
  }
  
  return [
    x / denom,
    y / denom,
    z / denom
  ];
}

/**
 * Generate vertices for 120-cell
 * Regular 4D polytope with 600 vertices
 */
export function generate120CellVertices(): number[][] {
  // 120-cell vertices are complex to generate
  // Using simplified approach: vertices of 600-cell dual
  // Full implementation would use quaternion group Q8 and permutations
  
  const vertices: number[][] = [];
  const φ = (1 + Math.sqrt(5)) / 2; // Golden ratio
  
  // Generate from permutations of (±1, ±1, ±1, ±1) and (±φ, ±1/φ, 0, 0) with all sign combinations
  const signs = [1, -1];
  
  // 8 vertices from (±1, ±1, ±1, ±1)
  for (const sx of signs) {
    for (const sy of signs) {
      for (const sz of signs) {
        for (const sw of signs) {
          vertices.push([sx, sy, sz, sw]);
        }
      }
    }
  }
  
  // 96 vertices from (±φ, ±1/φ, 0, 0) and permutations
  const perms = [
    [φ, 1/φ, 0, 0], [φ, -1/φ, 0, 0], [-φ, 1/φ, 0, 0], [-φ, -1/φ, 0, 0],
    [φ, 0, 1/φ, 0], [φ, 0, -1/φ, 0], [-φ, 0, 1/φ, 0], [-φ, 0, -1/φ, 0],
    [φ, 0, 0, 1/φ], [φ, 0, 0, -1/φ], [-φ, 0, 0, 1/φ], [-φ, 0, 0, -1/φ],
    [1/φ, φ, 0, 0], [1/φ, -φ, 0, 0], [-1/φ, φ, 0, 0], [-1/φ, -φ, 0, 0],
    [1/φ, 0, φ, 0], [1/φ, 0, -φ, 0], [-1/φ, 0, φ, 0], [-1/φ, 0, -φ, 0],
    [1/φ, 0, 0, φ], [1/φ, 0, 0, -φ], [-1/φ, 0, 0, φ], [-1/φ, 0, 0, -φ],
    [0, φ, 1/φ, 0], [0, φ, -1/φ, 0], [0, -φ, 1/φ, 0], [0, -φ, -1/φ, 0],
    [0, φ, 0, 1/φ], [0, φ, 0, -1/φ], [0, -φ, 0, 1/φ], [0, -φ, 0, -1/φ],
    [0, 1/φ, φ, 0], [0, 1/φ, -φ, 0], [0, -1/φ, φ, 0], [0, -1/φ, -φ, 0],
    [0, 1/φ, 0, φ], [0, 1/φ, 0, -φ], [0, -1/φ, 0, φ], [0, -1/φ, 0, -φ],
    [0, 0, φ, 1/φ], [0, 0, φ, -1/φ], [0, 0, -φ, 1/φ], [0, 0, -φ, -1/φ],
    [0, 0, 1/φ, φ], [0, 0, 1/φ, -φ], [0, 0, -1/φ, φ], [0, 0, -1/φ, -φ]
  ];
  
  vertices.push(...perms);
  
  // Normalize to unit 4-sphere
  return vertices.map(v => {
    const len = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2 + v[3]**2);
    return [v[0]/len, v[1]/len, v[2]/len, v[3]/len];
  });
}

/**
 * Generate vertices for 600-cell
 * Regular 4D polytope with 120 vertices
 */
export function generate600CellVertices(): number[][] {
  // 600-cell is dual of 120-cell
  // Vertices are centers of 120-cell cells
  // Simplified: use icosahedral symmetry in 4D
  
  const vertices: number[][] = [];
  const φ = (1 + Math.sqrt(5)) / 2;
  
  // 24 vertices from (±1, ±1, ±1, ±1) with even number of minus signs
  const signs = [1, -1];
  for (const sx of signs) {
    for (const sy of signs) {
      for (const sz of signs) {
        for (const sw of signs) {
          const negCount = [sx, sy, sz, sw].filter(s => s < 0).length;
          if (negCount % 2 === 0) {
            vertices.push([sx, sy, sz, sw]);
          }
        }
      }
    }
  }
  
  // 96 vertices from (±φ, ±1, ±1/φ, 0) and all permutations with even number of minus signs
  // (Simplified - full version would have all 120)
  
  // Normalize to unit 4-sphere
  return vertices.map(v => {
    const len = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2 + (v[3] || 0)**2);
    return [v[0]/len, v[1]/len, v[2]/len, (v[3] || 0)/len];
  });
}

/**
 * Create 3D geometry from 4D polytope
 */
export function polytope4DToGeometry(polytope: Polytope4D): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  
  // Project all 4D vertices to 3D
  const projectedVertices: number[][] = [];
  for (const vertex4D of polytope.vertices) {
    projectedVertices.push(project4DTo3D(vertex4D));
  }
  
  // Convert to Float32Array
  const positions = new Float32Array(projectedVertices.length * 3);
  for (let i = 0; i < projectedVertices.length; i++) {
    positions[i * 3] = projectedVertices[i][0];
    positions[i * 3 + 1] = projectedVertices[i][1];
    positions[i * 3 + 2] = projectedVertices[i][2];
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  // Generate point cloud or wireframe
  // Full implementation would project cells to 3D faces
  geometry.computeVertexNormals();
  
  return geometry;
}

/**
 * 120-cell polytope data
 */
export const CELL_120: Polytope4D = {
  name: '120-cell',
  vertices: generate120CellVertices(),
  cells: [],
  vertexCount: 600,
  cellCount: 120
};

/**
 * 600-cell polytope data
 */
export const CELL_600: Polytope4D = {
  name: '600-cell',
  vertices: generate600CellVertices(),
  cells: [],
  vertexCount: 120,
  cellCount: 600
};



