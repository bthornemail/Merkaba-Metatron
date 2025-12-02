/**
 * MCH Framework Type Definitions
 * 
 * Type definitions for the Unified Merkaba–CST–Hopf Framework
 */

// Import types from H¹ cohomology client
import type { ChainComplex, CechComplex } from '../client/h1-cohomology-client';

/**
 * Merkaba Primitive Types
 * 
 * The 21 three-dimensional geometric primitives:
 * - 3 Euclidean: Point, Line, Plane
 * - 5 Platonic: Tetrahedron, Cube, Octahedron, Dodecahedron, Icosahedron
 * - 13 Archimedean: 11 non-chiral + 2 chiral (snub cube, snub dodecahedron)
 */
export enum MerkabaPrimitive {
  // Euclidean (3)
  POINT = 'point',
  LINE = 'line',
  PLANE = 'plane',
  
  // Platonic (5)
  TETRAHEDRON = 'tetrahedron',
  CUBE = 'cube',
  OCTAHEDRON = 'octahedron',
  DODECAHEDRON = 'dodecahedron',
  ICOSAHEDRON = 'icosahedron',
  
  // Archimedean - Non-chiral (11)
  TRUNCATED_TETRAHEDRON = 'truncated-tetrahedron',
  CUBOCTAHEDRON = 'cuboctahedron',
  TRUNCATED_CUBE = 'truncated-cube',
  TRUNCATED_OCTAHEDRON = 'truncated-octahedron',
  RHOMBICUBOCTAHEDRON = 'rhombicuboctahedron',
  TRUNCATED_CUBOCTAHEDRON = 'truncated-cuboctahedron',
  ICOSIDODECAHEDRON = 'icosidodecahedron',
  TRUNCATED_DODECAHEDRON = 'truncated-dodecahedron',
  TRUNCATED_ICOSAHEDRON = 'truncated-icosahedron',
  RHOMBICOSIDODECAHEDRON = 'rhombicosidodecahedron',
  TRUNCATED_ICOSIDODECAHEDRON = 'truncated-icosidodecahedron',
  
  // Archimedean - Chiral (2)
  SNUB_CUBE = 'snub-cube',              // Right-handed (dextral)
  SNUB_DODECAHEDRON = 'snub-dodecahedron'  // Left-handed (sinistral)
}

/**
 * Hopf Layer Structure
 * 
 * Represents a single layer in the 9-layer Hopf ascent
 */
export interface HopfLayer {
  layer: number;                    // 0-9
  merkabaPrimitive: MerkabaPrimitive;
  hopfFibration: HopfFibrationType;
  bettiChange: BettiChange;         // How homology changes at this layer
  description: string;
}

/**
 * Hopf Fibration Types
 */
export enum HopfFibrationType {
  TRIVIAL_S1_TO_S1 = 'trivial-s1-to-s1',
  S3_TO_S2 = 's3-to-s2',            // Classical Hopf (used 8 times)
  S7_TO_S4 = 's7-to-s4',            // Octonionic (layer 9)
  PROJECTIVE_COMPLETION = 'projective-completion'
}

/**
 * Betti Number Change
 * 
 * Describes how Betti numbers change at a given layer
 */
export interface BettiChange {
  beta0?: number;   // Change in β₀
  beta1?: number;   // Change in β₁
  beta2?: number;   // Change in β₂
  beta3?: number;   // Change in β₃
  beta4?: number;   // Change in β₄
  beta5?: number;   // Change in β₅
  beta6?: number;   // Change in β₆
  beta7?: number;   // Change in β₇
}

/**
 * Complete Betti Number Vector
 * 
 * Betti numbers across all dimensions (β₀ through β₇)
 */
export interface BettiNumbers {
  beta0: number;   // Connected components
  beta1: number;   // 1-cycles (loops)
  beta2: number;   // 2-cycles (voids)
  beta3: number;   // 3-cycles
  beta4: number;   // 4-cycles
  beta5: number;   // 5-cycles
  beta6: number;   // 6-cycles
  beta7: number;   // 7-cycles (octonionic)
}

/**
 * MCH Ascent Result
 * 
 * Complete result from MCH framework ascent
 */
export interface MCHResult {
  // Base computation (existing H¹)
  baseH1: number;                    // Original H¹ (often 0)
  baseBettiNumbers: BettiNumbers;   // Base Betti numbers
  
  // After MCH ascent
  liftedH1: number;                  // H¹ after Hopf lifts
  liftedBettiNumbers: BettiNumbers;  // Betti numbers after ascent
  
  // Ascent metadata
  closureLevel: number;              // 0-9 (ascent level reached)
  octonionicClosure: boolean;        // Reached octonionic closure?
  merkabaPrimitives: MerkabaPrimitive[];  // Primitives applied
  
  // Layer-by-layer results
  layers: HopfLayerResult[];         // Results for each layer
  
  // Chiral transformation (layer 9)
  chiralTransformation?: ChiralTransformation;
}

/**
 * Result for a single Hopf layer
 */
export interface HopfLayerResult {
  layer: number;
  primitive: MerkabaPrimitive;
  bettiNumbers: BettiNumbers;
  homologyChange: BettiChange;
}

/**
 * Chiral Transformation
 * 
 * S⁷² × S³² structure for chiral snub solids
 */
export interface ChiralTransformation {
  dextral: {
    s7: number;    // First copy of S⁷
    s3: number;    // First copy of S³
  };
  sinistral: {
    s7: number;    // Second copy of S⁷
    s3: number;    // Second copy of S³
  };
  bettiShift: {
    beta1ToBeta3: number;  // β₁ → β₃
    beta1ToBeta7: number;  // β₁ → β₇
  };
}

/**
 * Octonionic Closure
 * 
 * Final state after reaching octonionic closure
 */
export interface OctonionicClosure {
  reached: boolean;
  fanoPlaneEncoding: FanoPlaneEncoding;
  g2Symmetry: boolean;               // G₂ = Aut(𝕆) symmetry
  exceptionalLieAlgebra: ExceptionalLieAlgebra;
  bettiNumbers: BettiNumbers;
}

/**
 * Fano Plane Encoding
 * 
 * 7 points/lines encoding octonion multiplication
 */
export interface FanoPlaneEncoding {
  points: number[];                  // 7 points
  lines: number[][];                 // 7 lines (3 points each)
  multiplicationTable: number[][];   // Octonion multiplication
}

/**
 * Exceptional Lie Algebra
 */
export enum ExceptionalLieAlgebra {
  G2 = 'G2',      // dim 14, Aut(𝕆)
  F4 = 'F4',      // dim 52
  E6 = 'E6',      // dim 78
  E7 = 'E7',      // dim 133
  E8 = 'E8'       // dim 248
}

/**
 * MCH Ascent Options
 */
export interface MCHOptions {
  includeAllLayers?: boolean;         // Include all 9 layers?
  targetClosure?: 'octonionic' | 'partial';  // Target closure level
  includeChiral?: boolean;             // Include chiral transformation?
  verbose?: boolean;                   // Verbose output?
}

/**
 * Hopf Lift Result
 * 
 * Result from applying a single Hopf fibration
 */
export interface HopfLiftResult {
  complex: ChainComplex;
  bettiChange: BettiChange;
  layer: number;
  primitive?: MerkabaPrimitive;
}

/**
 * Merkaba Primitive Metadata
 * 
 * Geometric properties of a Merkaba primitive
 */
export interface MerkabaPrimitiveMetadata {
  primitive: MerkabaPrimitive;
  vertices: number;
  edges: number;
  faces: number;
  symmetryGroup: string;              // A₄, S₄, A₅, etc.
  eulerTotient: number;               // φ(V)
  isChiral: boolean;
  chirality?: 'dextral' | 'sinistral';
}

/**
 * All 21 Merkaba Primitives with Metadata
 */
export const MERKABA_PRIMITIVES: MerkabaPrimitiveMetadata[] = [
  // Euclidean (3)
  { primitive: MerkabaPrimitive.POINT, vertices: 1, edges: 0, faces: 0, symmetryGroup: 'trivial', eulerTotient: 1, isChiral: false },
  { primitive: MerkabaPrimitive.LINE, vertices: 2, edges: 1, faces: 0, symmetryGroup: 'trivial', eulerTotient: 1, isChiral: false },
  { primitive: MerkabaPrimitive.PLANE, vertices: Infinity, edges: Infinity, faces: 1, symmetryGroup: 'E(2)', eulerTotient: 0, isChiral: false },
  
  // Platonic (5)
  { primitive: MerkabaPrimitive.TETRAHEDRON, vertices: 4, edges: 6, faces: 4, symmetryGroup: 'A₄', eulerTotient: 2, isChiral: false },
  { primitive: MerkabaPrimitive.CUBE, vertices: 8, edges: 12, faces: 6, symmetryGroup: 'S₄', eulerTotient: 4, isChiral: false },
  { primitive: MerkabaPrimitive.OCTAHEDRON, vertices: 6, edges: 12, faces: 8, symmetryGroup: 'S₄', eulerTotient: 2, isChiral: false },
  { primitive: MerkabaPrimitive.DODECAHEDRON, vertices: 20, edges: 30, faces: 12, symmetryGroup: 'A₅', eulerTotient: 8, isChiral: false },
  { primitive: MerkabaPrimitive.ICOSAHEDRON, vertices: 12, edges: 30, faces: 20, symmetryGroup: 'A₅', eulerTotient: 4, isChiral: false },
  
  // Archimedean - Non-chiral (11)
  { primitive: MerkabaPrimitive.TRUNCATED_TETRAHEDRON, vertices: 12, edges: 18, faces: 8, symmetryGroup: 'A₄', eulerTotient: 4, isChiral: false },
  { primitive: MerkabaPrimitive.CUBOCTAHEDRON, vertices: 12, edges: 24, faces: 14, symmetryGroup: 'O_h', eulerTotient: 4, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_CUBE, vertices: 24, edges: 36, faces: 14, symmetryGroup: 'O_h', eulerTotient: 8, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_OCTAHEDRON, vertices: 24, edges: 36, faces: 14, symmetryGroup: 'O_h', eulerTotient: 8, isChiral: false },
  { primitive: MerkabaPrimitive.RHOMBICUBOCTAHEDRON, vertices: 24, edges: 48, faces: 26, symmetryGroup: 'O_h', eulerTotient: 8, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_CUBOCTAHEDRON, vertices: 48, edges: 72, faces: 26, symmetryGroup: 'O_h', eulerTotient: 16, isChiral: false },
  { primitive: MerkabaPrimitive.ICOSIDODECAHEDRON, vertices: 30, edges: 60, faces: 32, symmetryGroup: 'I_h', eulerTotient: 8, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_DODECAHEDRON, vertices: 60, edges: 90, faces: 32, symmetryGroup: 'I_h', eulerTotient: 16, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_ICOSAHEDRON, vertices: 60, edges: 90, faces: 32, symmetryGroup: 'I_h', eulerTotient: 16, isChiral: false },
  { primitive: MerkabaPrimitive.RHOMBICOSIDODECAHEDRON, vertices: 60, edges: 120, faces: 62, symmetryGroup: 'I_h', eulerTotient: 16, isChiral: false },
  { primitive: MerkabaPrimitive.TRUNCATED_ICOSIDODECAHEDRON, vertices: 120, edges: 180, faces: 62, symmetryGroup: 'I_h', eulerTotient: 32, isChiral: false },
  
  // Archimedean - Chiral (2)
  { primitive: MerkabaPrimitive.SNUB_CUBE, vertices: 24, edges: 60, faces: 38, symmetryGroup: 'O', eulerTotient: 8, isChiral: true, chirality: 'dextral' },
  { primitive: MerkabaPrimitive.SNUB_DODECAHEDRON, vertices: 60, edges: 150, faces: 92, symmetryGroup: 'I', eulerTotient: 16, isChiral: true, chirality: 'sinistral' }
];

/**
 * Get metadata for a Merkaba primitive
 */
export function getMerkabaPrimitiveMetadata(primitive: MerkabaPrimitive): MerkabaPrimitiveMetadata | undefined {
  return MERKABA_PRIMITIVES.find(p => p.primitive === primitive);
}

/**
 * Get all primitives for a given layer
 */
export function getPrimitivesForLayer(layer: number): MerkabaPrimitive[] {
  switch (layer) {
    case 0: return [MerkabaPrimitive.POINT];
    case 1: return [MerkabaPrimitive.LINE];
    case 2: return [MerkabaPrimitive.PLANE];
    case 3: return [MerkabaPrimitive.TETRAHEDRON];
    case 4: return [MerkabaPrimitive.CUBE];
    case 5: return [MerkabaPrimitive.OCTAHEDRON];
    case 6: return [MerkabaPrimitive.DODECAHEDRON];
    case 7: return [MerkabaPrimitive.ICOSAHEDRON];
    case 8: return [
      MerkabaPrimitive.TRUNCATED_TETRAHEDRON,
      MerkabaPrimitive.CUBOCTAHEDRON,
      MerkabaPrimitive.TRUNCATED_CUBE,
      MerkabaPrimitive.TRUNCATED_OCTAHEDRON,
      MerkabaPrimitive.RHOMBICUBOCTAHEDRON,
      MerkabaPrimitive.TRUNCATED_CUBOCTAHEDRON,
      MerkabaPrimitive.ICOSIDODECAHEDRON,
      MerkabaPrimitive.TRUNCATED_DODECAHEDRON,
      MerkabaPrimitive.TRUNCATED_ICOSAHEDRON,
      MerkabaPrimitive.RHOMBICOSIDODECAHEDRON,
      MerkabaPrimitive.TRUNCATED_ICOSIDODECAHEDRON
    ];
    case 9: return [MerkabaPrimitive.SNUB_CUBE, MerkabaPrimitive.SNUB_DODECAHEDRON];
    default: return [];
  }
}

