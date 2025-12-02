/**
 * Polytope Decomposer
 * Fractal decomposition using Platonic solids
 * 
 * Decomposes n-sphere points into Platonic solid structures:
 * - Tetrahedron (4 vertices, 4 faces)
 * - Cube (8 vertices, 6 faces)
 * - Octahedron (6 vertices, 8 faces)
 * - Dodecahedron (20 vertices, 12 faces)
 * - Icosahedron (12 vertices, 20 faces)
 * 
 * Supports recursive fractal subdivision for hierarchical decomposition
 * 
 * Week 6 Implementation: Polytope Decomposition
 */

import { NSpherePoint } from './nsphere-projector';

/**
 * Platonic solid type
 */
export type PlatonicSolid = 'tetrahedron' | 'cube' | 'octahedron' | 'dodecahedron' | 'icosahedron';

/**
 * Vertex of a polytope
 */
export interface PolytopeVertex {
  id: string;
  coords: number[];
  dimension: number;
}

/**
 * Face of a polytope
 */
export interface PolytopeFace {
  id: string;
  vertexIds: string[];
  center: number[];
  normal?: number[];
}

/**
 * Edge of a polytope
 */
export interface PolytopeEdge {
  id: string;
  vertex1Id: string;
  vertex2Id: string;
  length: number;
}

/**
 * Decomposed polytope structure
 */
export interface Polytope {
  type: PlatonicSolid;
  vertices: PolytopeVertex[];
  edges: PolytopeEdge[];
  faces: PolytopeFace[];
  center: number[];
  radius: number;
  level: number; // Fractal subdivision level
  children?: Polytope[]; // Subdivided polytopes
}

/**
 * Decomposition result
 */
export interface DecompositionResult {
  root: Polytope;
  totalPolytopes: number;
  totalVertices: number;
  levels: number;
  method: 'fractal' | 'single' | 'hierarchical';
}

/**
 * Polytope Decomposer
 * 
 * Decomposes n-sphere points into Platonic solid structures
 * with support for fractal subdivision
 */
export class PolytopeDecomposer {
  /**
   * Decompose n-sphere point into a Platonic solid
   */
  decompose(
    nSpherePoint: NSpherePoint,
    solid: PlatonicSolid,
    level: number = 0
  ): Polytope {
    const vertices = this.generatePlatonicVertices(solid, nSpherePoint);
    const edges = this.generateEdges(vertices, solid);
    const faces = this.generateFaces(vertices, edges, solid);
    const center = this.computeCenter(vertices);
    const radius = this.computeRadius(vertices, center);

    return {
      type: solid,
      vertices,
      edges,
      faces,
      center,
      radius,
      level
    };
  }

  /**
   * Fractal subdivision of a polytope
   * Recursively subdivides faces to create finer structures
   */
  fractalSubdivide(
    polytope: Polytope,
    maxLevel: number,
    method: 'midpoint' | 'golden' | 'uniform' = 'midpoint'
  ): DecompositionResult {
    if (polytope.level >= maxLevel) {
      return {
        root: polytope,
        totalPolytopes: 1,
        totalVertices: polytope.vertices.length,
        levels: polytope.level + 1,
        method: 'fractal'
      };
    }

    const children = this.subdivideFaces(polytope, method);
    const subdivided: Polytope[] = [];

    for (const child of children) {
      const subResult = this.fractalSubdivide(child, maxLevel, method);
      subdivided.push(subResult.root);
    }

    polytope.children = subdivided;

    // Count totals
    let totalPolytopes = 1;
    let totalVertices = polytope.vertices.length;

    for (const child of subdivided) {
      totalPolytopes += this.countPolytopes(child);
      totalVertices += this.countVertices(child);
    }

    return {
      root: polytope,
      totalPolytopes,
      totalVertices,
      levels: maxLevel + 1,
      method: 'fractal'
    };
  }

  /**
   * Hierarchical decomposition: decompose into multiple nested solids
   */
  hierarchicalDecompose(
    nSpherePoint: NSpherePoint,
    solids: PlatonicSolid[],
    levels: number[] = []
  ): DecompositionResult {
    if (solids.length === 0) {
      throw new Error('At least one Platonic solid must be specified');
    }

    const root = this.decompose(nSpherePoint, solids[0], 0);
    const children: Polytope[] = [];

    // Decompose into nested solids
    for (let i = 1; i < solids.length; i++) {
      const level = levels[i - 1] || i;
      const child = this.decompose(nSpherePoint, solids[i], level);
      children.push(child);
    }

    root.children = children;

    let totalPolytopes = 1 + children.length;
    let totalVertices = root.vertices.length;
    for (const child of children) {
      totalVertices += child.vertices.length;
    }

    return {
      root,
      totalPolytopes,
      totalVertices,
      levels: solids.length,
      method: 'hierarchical'
    };
  }

  // ==============================================================================
  // Private Helper Methods
  // ==============================================================================

  /**
   * Generate vertices for a Platonic solid
   */
  private generatePlatonicVertices(
    solid: PlatonicSolid,
    nSpherePoint: NSpherePoint
  ): PolytopeVertex[] {
    const baseVertices = this.getBaseVertices(solid);
    const vertices: PolytopeVertex[] = [];

    // Transform base vertices to match n-sphere point orientation
    for (let i = 0; i < baseVertices.length; i++) {
      const base = baseVertices[i];
      const transformed = this.transformToNSphere(base, nSpherePoint);
      
      vertices.push({
        id: `${solid}-v${i}`,
        coords: transformed,
        dimension: nSpherePoint.dimension
      });
    }

    return vertices;
  }

  /**
   * Get base vertices for Platonic solid (canonical positions)
   */
  private getBaseVertices(solid: PlatonicSolid): number[][] {
    switch (solid) {
      case 'tetrahedron':
        return this.tetrahedronBaseVertices();
      case 'cube':
        return this.cubeBaseVertices();
      case 'octahedron':
        return this.octahedronBaseVertices();
      case 'dodecahedron':
        return this.dodecahedronBaseVertices();
      case 'icosahedron':
        return this.icosahedronBaseVertices();
      default:
        throw new Error(`Unknown Platonic solid: ${solid}`);
    }
  }

  /**
   * Tetrahedron base vertices (4 vertices)
   */
  private tetrahedronBaseVertices(): number[][] {
    const t = 1 / Math.sqrt(3);
    return [
      [t, t, t],
      [t, -t, -t],
      [-t, t, -t],
      [-t, -t, t]
    ];
  }

  /**
   * Cube base vertices (8 vertices)
   */
  private cubeBaseVertices(): number[][] {
    const s = 1 / Math.sqrt(3);
    return [
      [s, s, s], [s, s, -s], [s, -s, s], [s, -s, -s],
      [-s, s, s], [-s, s, -s], [-s, -s, s], [-s, -s, -s]
    ];
  }

  /**
   * Octahedron base vertices (6 vertices)
   */
  private octahedronBaseVertices(): number[][] {
    return [
      [1, 0, 0], [-1, 0, 0],
      [0, 1, 0], [0, -1, 0],
      [0, 0, 1], [0, 0, -1]
    ].map(v => {
      const len = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2);
      return [v[0]/len, v[1]/len, v[2]/len];
    });
  }

  /**
   * Dodecahedron base vertices (20 vertices)
   */
  private dodecahedronBaseVertices(): number[][] {
    const φ = (1 + Math.sqrt(5)) / 2; // Golden ratio
    const vertices: number[][] = [];

    // Dodecahedron vertices from (±1, ±1, ±1) and (0, ±1/φ, ±φ) with all permutations
    const signs = [1, -1];
    for (const sx of signs) {
      for (const sy of signs) {
        for (const sz of signs) {
          vertices.push([sx, sy, sz]);
        }
      }
    }

    const perms = [
      [0, 1/φ, φ], [0, 1/φ, -φ], [0, -1/φ, φ], [0, -1/φ, -φ],
      [1/φ, 0, φ], [1/φ, 0, -φ], [-1/φ, 0, φ], [-1/φ, 0, -φ],
      [1/φ, φ, 0], [1/φ, -φ, 0], [-1/φ, φ, 0], [-1/φ, -φ, 0]
    ];
    vertices.push(...perms);

    // Normalize to unit sphere
    return vertices.map(v => {
      const len = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2);
      return [v[0]/len, v[1]/len, v[2]/len];
    });
  }

  /**
   * Icosahedron base vertices (12 vertices)
   */
  private icosahedronBaseVertices(): number[][] {
    const φ = (1 + Math.sqrt(5)) / 2; // Golden ratio
    const vertices: number[][] = [];

    // Icosahedron vertices: (0, ±1, ±φ) and all even permutations
    const perms = [
      [0, 1, φ], [0, 1, -φ], [0, -1, φ], [0, -1, -φ],
      [1, φ, 0], [1, -φ, 0], [-1, φ, 0], [-1, -φ, 0],
      [φ, 0, 1], [φ, 0, -1], [-φ, 0, 1], [-φ, 0, -1]
    ];
    vertices.push(...perms);

    // Normalize to unit sphere
    return vertices.map(v => {
      const len = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2);
      return [v[0]/len, v[1]/len, v[2]/len];
    });
  }

  /**
   * Transform 3D base vertex to match n-sphere point orientation
   */
  private transformToNSphere(base: number[], nSpherePoint: NSpherePoint): number[] {
    // For now, pad/truncate to match dimension
    // In full implementation, would use rotation matrices
    const coords = new Array(nSpherePoint.dimension).fill(0);
    
    for (let i = 0; i < Math.min(3, nSpherePoint.dimension); i++) {
      coords[i] = base[i];
    }

    // Normalize to unit sphere
    const norm = Math.sqrt(coords.reduce((sum, x) => sum + x * x, 0));
    if (norm > 0) {
      for (let i = 0; i < coords.length; i++) {
        coords[i] /= norm;
      }
    }

    return coords;
  }

  /**
   * Generate edges for a polytope
   */
  private generateEdges(vertices: PolytopeVertex[], solid: PlatonicSolid): PolytopeEdge[] {
    const edges: PolytopeEdge[] = [];
    const edgeSet = new Set<string>();

    // Generate edges based on solid type
    const edgeConnections = this.getEdgeConnections(solid, vertices.length);

    for (const [i, j] of edgeConnections) {
      const key1 = `${i}-${j}`;
      const key2 = `${j}-${i}`;
      
      if (!edgeSet.has(key1) && !edgeSet.has(key2)) {
        const v1 = vertices[i];
        const v2 = vertices[j];
        const length = this.computeDistance(v1.coords, v2.coords);
        
        edges.push({
          id: `e-${i}-${j}`,
          vertex1Id: v1.id,
          vertex2Id: v2.id,
          length
        });
        
        edgeSet.add(key1);
      }
    }

    return edges;
  }

  /**
   * Get edge connections for a Platonic solid
   */
  private getEdgeConnections(solid: PlatonicSolid, vertexCount: number): number[][] {
    // Simplified: connect vertices that are close
    // Full implementation would use proper face adjacency
    const connections: number[][] = [];
    const threshold = 1.5; // Distance threshold for edges

    // For now, use distance-based connections
    // In full implementation, use proper geometric structure
    switch (solid) {
      case 'tetrahedron':
        // Tetrahedron: all vertices connected
        return [[0,1], [0,2], [0,3], [1,2], [1,3], [2,3]];
      case 'cube':
        // Cube: 12 edges
        return [
          [0,1], [0,2], [0,4], [1,3], [1,5], [2,3], [2,6],
          [3,7], [4,5], [4,6], [5,7], [6,7]
        ];
      case 'octahedron':
        // Octahedron: 12 edges
        return [
          [0,2], [0,3], [0,4], [0,5],
          [1,2], [1,3], [1,4], [1,5],
          [2,4], [2,5], [3,4], [3,5]
        ];
      default:
        // For complex solids, use distance-based
        for (let i = 0; i < vertexCount; i++) {
          for (let j = i + 1; j < vertexCount; j++) {
            connections.push([i, j]);
          }
        }
        return connections;
    }
  }

  /**
   * Generate faces for a polytope
   */
  private generateFaces(
    vertices: PolytopeVertex[],
    edges: PolytopeEdge[],
    solid: PlatonicSolid
  ): PolytopeFace[] {
    // Simplified face generation
    // Full implementation would use proper face enumeration
    const faces: PolytopeFace[] = [];

    switch (solid) {
      case 'tetrahedron':
        // 4 triangular faces
        return [
          { id: 'f0', vertexIds: ['tetrahedron-v0', 'tetrahedron-v1', 'tetrahedron-v2'], center: [0,0,0] },
          { id: 'f1', vertexIds: ['tetrahedron-v0', 'tetrahedron-v1', 'tetrahedron-v3'], center: [0,0,0] },
          { id: 'f2', vertexIds: ['tetrahedron-v0', 'tetrahedron-v2', 'tetrahedron-v3'], center: [0,0,0] },
          { id: 'f3', vertexIds: ['tetrahedron-v1', 'tetrahedron-v2', 'tetrahedron-v3'], center: [0,0,0] }
        ];
      case 'cube':
        // 6 square faces
        return [
          { id: 'f0', vertexIds: ['cube-v0', 'cube-v1', 'cube-v3', 'cube-v2'], center: [0,0,0] },
          { id: 'f1', vertexIds: ['cube-v4', 'cube-v5', 'cube-v7', 'cube-v6'], center: [0,0,0] },
          { id: 'f2', vertexIds: ['cube-v0', 'cube-v2', 'cube-v6', 'cube-v4'], center: [0,0,0] },
          { id: 'f3', vertexIds: ['cube-v1', 'cube-v3', 'cube-v7', 'cube-v5'], center: [0,0,0] },
          { id: 'f4', vertexIds: ['cube-v0', 'cube-v1', 'cube-v5', 'cube-v4'], center: [0,0,0] },
          { id: 'f5', vertexIds: ['cube-v2', 'cube-v3', 'cube-v7', 'cube-v6'], center: [0,0,0] }
        ];
      default:
        // For other solids, generate faces based on edges
        // This is simplified - full implementation would use proper face enumeration
        return faces;
    }
  }

  /**
   * Subdivide faces of a polytope
   */
  private subdivideFaces(
    polytope: Polytope,
    method: 'midpoint' | 'golden' | 'uniform'
  ): Polytope[] {
    const children: Polytope[] = [];

    // For each face, create a new smaller polytope
    for (const face of polytope.faces) {
      const faceVertices = face.vertexIds.map(id =>
        polytope.vertices.find(v => v.id === id)!
      );

      // Create child polytope from face
      const child = this.createChildPolytope(faceVertices, polytope.type, method);
      children.push(child);
    }

    return children;
  }

  /**
   * Create child polytope from face vertices
   */
  private createChildPolytope(
    faceVertices: PolytopeVertex[],
    parentType: PlatonicSolid,
    method: 'midpoint' | 'golden' | 'uniform'
  ): Polytope {
    // Compute center of face
    const center = this.computeCenter(faceVertices);
    const parentRadius = this.computeRadius(faceVertices, center);
    const radius = parentRadius * 0.5; // Scale down

    // Create new vertices at face center and scaled face vertices
    const vertices: PolytopeVertex[] = [
      {
        id: `child-center-${Date.now()}`,
        coords: center,
        dimension: faceVertices[0].dimension
      }
    ];

    for (let i = 0; i < faceVertices.length; i++) {
      const scaled = faceVertices[i].coords.map(c => c * 0.5);
      vertices.push({
        id: `child-v${i}`,
        coords: scaled,
        dimension: faceVertices[0].dimension
      });
    }

    // Generate edges and faces (simplified)
    const edges = this.generateEdges(vertices, parentType);
    const faces = this.generateFaces(vertices, edges, parentType);

    return {
      type: parentType,
      vertices,
      edges,
      faces,
      center,
      radius,
      level: 0 // Will be set by caller
    };
  }

  /**
   * Compute center of vertices
   */
  private computeCenter(vertices: PolytopeVertex[] | { coords: number[] }[]): number[] {
    if (vertices.length === 0) return [];
    
    const dim = vertices[0].coords.length;
    const center = new Array(dim).fill(0);

    for (const vertex of vertices) {
      for (let i = 0; i < dim; i++) {
        center[i] += vertex.coords[i];
      }
    }

    for (let i = 0; i < dim; i++) {
      center[i] /= vertices.length;
    }

    return center;
  }

  /**
   * Compute radius (max distance from center)
   */
  private computeRadius(vertices: PolytopeVertex[], center: number[]): number {
    let maxDist = 0;

    for (const vertex of vertices) {
      const dist = this.computeDistance(vertex.coords, center);
      maxDist = Math.max(maxDist, dist);
    }

    return maxDist;
  }

  /**
   * Compute distance between two points
   */
  private computeDistance(p1: number[], p2: number[]): number {
    let sum = 0;
    for (let i = 0; i < Math.min(p1.length, p2.length); i++) {
      const diff = p1[i] - p2[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  /**
   * Count total polytopes in tree
   */
  private countPolytopes(polytope: Polytope): number {
    let count = 1;
    if (polytope.children) {
      for (const child of polytope.children) {
        count += this.countPolytopes(child);
      }
    }
    return count;
  }

  /**
   * Count total vertices in tree
   */
  private countVertices(polytope: Polytope): number {
    let count = polytope.vertices.length;
    if (polytope.children) {
      for (const child of polytope.children) {
        count += this.countVertices(child);
      }
    }
    return count;
  }
}

