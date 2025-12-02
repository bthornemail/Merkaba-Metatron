/**
 * Polytope Decomposer Tests
 * Tests Platonic solid decomposition and fractal subdivision
 *
 * Run with: npm test -- polytope-decomposer.test.ts
 */

import { PolytopeDecomposer, PlatonicSolid } from '../projectors/polytope-decomposer';
import { NSpherePoint } from '../projectors/nsphere-projector';

describe('PolytopeDecomposer', () => {
  let decomposer: PolytopeDecomposer;

  beforeAll(() => {
    decomposer = new PolytopeDecomposer();
  });

  describe('Platonic Solid Decomposition', () => {
    const testNSphere: NSpherePoint = {
      dimension: 3,
      coords: [1, 0, 0],
      radius: 1,
      norm_sq: 1
    };

    test('should decompose into tetrahedron', () => {
      const polytope = decomposer.decompose(testNSphere, 'tetrahedron');

      expect(polytope).toBeDefined();
      expect(polytope.type).toBe('tetrahedron');
      expect(polytope.vertices).toHaveLength(4);
      expect(polytope.level).toBe(0);
      expect(polytope.center).toBeDefined();
      expect(polytope.radius).toBeGreaterThan(0);
    });

    test('should decompose into cube', () => {
      const polytope = decomposer.decompose(testNSphere, 'cube');

      expect(polytope).toBeDefined();
      expect(polytope.type).toBe('cube');
      expect(polytope.vertices).toHaveLength(8);
      expect(polytope.edges.length).toBeGreaterThan(0);
    });

    test('should decompose into octahedron', () => {
      const polytope = decomposer.decompose(testNSphere, 'octahedron');

      expect(polytope).toBeDefined();
      expect(polytope.type).toBe('octahedron');
      expect(polytope.vertices).toHaveLength(6);
    });

    test('should decompose into dodecahedron', () => {
      const polytope = decomposer.decompose(testNSphere, 'dodecahedron');

      expect(polytope).toBeDefined();
      expect(polytope.type).toBe('dodecahedron');
      expect(polytope.vertices).toHaveLength(20);
    });

    test('should decompose into icosahedron', () => {
      const polytope = decomposer.decompose(testNSphere, 'icosahedron');

      expect(polytope).toBeDefined();
      expect(polytope.type).toBe('icosahedron');
      expect(polytope.vertices).toHaveLength(12);
    });
  });

  describe('Fractal Subdivision', () => {
    const testNSphere: NSpherePoint = {
      dimension: 3,
      coords: [1, 0, 0],
      radius: 1,
      norm_sq: 1
    };

    test('should subdivide tetrahedron to level 1', () => {
      const polytope = decomposer.decompose(testNSphere, 'tetrahedron');
      const result = decomposer.fractalSubdivide(polytope, 1, 'midpoint');

      expect(result).toBeDefined();
      expect(result.root.children).toBeDefined();
      expect(result.root.children!.length).toBeGreaterThan(0);
      expect(result.totalPolytopes).toBeGreaterThan(1);
      expect(result.levels).toBe(2);
    });

    test('should subdivide cube to level 2', () => {
      const polytope = decomposer.decompose(testNSphere, 'cube');
      const result = decomposer.fractalSubdivide(polytope, 2, 'midpoint');

      expect(result).toBeDefined();
      expect(result.levels).toBe(3);
      expect(result.totalPolytopes).toBeGreaterThan(1);
    });

    test('should handle max level 0 (no subdivision)', () => {
      const polytope = decomposer.decompose(testNSphere, 'tetrahedron');
      const result = decomposer.fractalSubdivide(polytope, 0, 'midpoint');

      expect(result).toBeDefined();
      expect(result.root.children).toBeUndefined();
      expect(result.totalPolytopes).toBe(1);
      expect(result.totalVertices).toBe(4);
    });

    test('should use golden ratio method for subdivision', () => {
      const polytope = decomposer.decompose(testNSphere, 'icosahedron');
      const result = decomposer.fractalSubdivide(polytope, 1, 'golden');

      expect(result).toBeDefined();
      expect(result.method).toBe('fractal');
      expect(result.root.children).toBeDefined();
    });
  });

  describe('Hierarchical Decomposition', () => {
    const testNSphere: NSpherePoint = {
      dimension: 3,
      coords: [1, 0, 0],
      radius: 1,
      norm_sq: 1
    };

    test('should create hierarchical decomposition with multiple solids', () => {
      const solids: PlatonicSolid[] = ['tetrahedron', 'cube', 'octahedron'];
      const result = decomposer.hierarchicalDecompose(testNSphere, solids);

      expect(result).toBeDefined();
      expect(result.root.type).toBe('tetrahedron');
      expect(result.root.children).toBeDefined();
      expect(result.root.children!.length).toBe(2);
      expect(result.totalPolytopes).toBe(3);
      expect(result.method).toBe('hierarchical');
    });

    test('should handle single solid in hierarchy', () => {
      const solids: PlatonicSolid[] = ['dodecahedron'];
      const result = decomposer.hierarchicalDecompose(testNSphere, solids);

      expect(result).toBeDefined();
      expect(result.root.type).toBe('dodecahedron');
      expect(result.root.children).toBeUndefined();
      expect(result.totalPolytopes).toBe(1);
    });

    test('should create nested structure with all 5 Platonic solids', () => {
      const solids: PlatonicSolid[] = [
        'tetrahedron',
        'cube',
        'octahedron',
        'dodecahedron',
        'icosahedron'
      ];
      const result = decomposer.hierarchicalDecompose(testNSphere, solids);

      expect(result).toBeDefined();
      expect(result.totalPolytopes).toBe(5);
      expect(result.levels).toBe(5);
    });
  });

  describe('High-Dimensional Decomposition', () => {
    test('should decompose 4D sphere point', () => {
      const nSphere4D: NSpherePoint = {
        dimension: 4,
        coords: [1, 0, 0, 0],
        radius: 1,
        norm_sq: 1
      };

      const polytope = decomposer.decompose(nSphere4D, 'tetrahedron');

      expect(polytope).toBeDefined();
      expect(polytope.vertices[0].dimension).toBe(4);
      expect(polytope.vertices[0].coords).toHaveLength(4);
    });

    test('should decompose 5D sphere point', () => {
      const nSphere5D: NSpherePoint = {
        dimension: 5,
        coords: [1, 0, 0, 0, 0],
        radius: 1,
        norm_sq: 1
      };

      const polytope = decomposer.decompose(nSphere5D, 'cube');

      expect(polytope).toBeDefined();
      expect(polytope.vertices[0].dimension).toBe(5);
      expect(polytope.vertices[0].coords).toHaveLength(5);
    });
  });

  describe('Edge Cases', () => {
    test('should handle zero-radius sphere', () => {
      const zeroSphere: NSpherePoint = {
        dimension: 3,
        coords: [0, 0, 0],
        radius: 0,
        norm_sq: 0
      };

      const polytope = decomposer.decompose(zeroSphere, 'tetrahedron');

      expect(polytope).toBeDefined();
      expect(polytope.vertices.length).toBe(4);
    });

    test('should handle 1D sphere point', () => {
      const nSphere1D: NSpherePoint = {
        dimension: 1,
        coords: [1],
        radius: 1,
        norm_sq: 1
      };

      const polytope = decomposer.decompose(nSphere1D, 'tetrahedron');

      expect(polytope).toBeDefined();
      expect(polytope.vertices[0].dimension).toBe(1);
    });
  });
});

