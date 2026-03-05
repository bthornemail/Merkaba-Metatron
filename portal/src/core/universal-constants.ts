/**
 * Universal Physical Constants as Measurement Basis
 * 
 * Seven fundamental constants that define natural scales:
 * 1. c - Speed of light
 * 2. ℏ - Reduced Planck constant
 * 3. G - Gravitational constant
 * 4. φ - Golden ratio
 * 5. π - Pi
 * 6. e - Euler's number
 * 7. α - Fine structure constant
 * 
 * These map to the 7 imaginary octonion units (e₁ through e₇)
 */

import { Ket, basisKet } from './quantum';
import { Octonion, makeOctonion, normalizeOctonion } from './octonions';

export type ConstantType = 'c' | 'ℏ' | 'G' | 'φ' | 'π' | 'e' | 'α';

export type RegimeType = 
  | 'relativistic'    // c dominates
  | 'quantum'         // ℏ dominates
  | 'gravitational'   // G dominates
  | 'self-similar'    // φ dominates
  | 'circular'        // π dominates
  | 'exponential'     // e dominates
  | 'electromagnetic' // α dominates
  | 'unknown';

export interface UniversalConstant {
  symbol: ConstantType;
  name: string;
  value: number;
  unit: string;
  fanoPoint: number;  // Index 1-7 (e₁ through e₇)
  regime: RegimeType;
}

/**
 * The seven universal constants
 */
export const UNIVERSAL_CONSTANTS: UniversalConstant[] = [
  {
    symbol: 'c',
    name: 'Speed of light',
    value: 299792458,
    unit: 'm/s',
    fanoPoint: 1,  // e₁
    regime: 'relativistic'
  },
  {
    symbol: 'ℏ',
    name: 'Reduced Planck constant',
    value: 1.054571817e-34,
    unit: 'J·s',
    fanoPoint: 2,  // e₂
    regime: 'quantum'
  },
  {
    symbol: 'G',
    name: 'Gravitational constant',
    value: 6.67430e-11,
    unit: 'm³/(kg·s²)',
    fanoPoint: 3,  // e₃
    regime: 'gravitational'
  },
  {
    symbol: 'φ',
    name: 'Golden ratio',
    value: 1.618033988749895,
    unit: 'dimensionless',
    fanoPoint: 4,  // e₄
    regime: 'self-similar'
  },
  {
    symbol: 'π',
    name: 'Pi',
    value: 3.141592653589793,
    unit: 'dimensionless',
    fanoPoint: 5,  // e₅
    regime: 'circular'
  },
  {
    symbol: 'e',
    name: "Euler's number",
    value: 2.718281828459045,
    unit: 'dimensionless',
    fanoPoint: 6,  // e₆
    regime: 'exponential'
  },
  {
    symbol: 'α',
    name: 'Fine structure constant',
    value: 0.0072973525693,
    unit: 'dimensionless',
    fanoPoint: 7,  // e₇
    regime: 'electromagnetic'
  },
];

/**
 * Convert universal constant to octonion basis vector
 * Maps constant to its corresponding Fano point (e₁ through e₇)
 */
export function constantToOctonion(constant: ConstantType): Octonion {
  const constData = UNIVERSAL_CONSTANTS.find(c => c.symbol === constant);
  if (!constData) {
    throw new Error(`Unknown constant: ${constant}`);
  }
  
  const components = [0, 0, 0, 0, 0, 0, 0, 0];
  components[constData.fanoPoint] = constData.value;
  
  return makeOctonion(
    components[0],
    components[1],
    components[2],
    components[3],
    components[4],
    components[5],
    components[6],
    components[7]
  );
}

/**
 * Convert universal constant to quantum ket
 * Creates a basis ket in the 8D Hilbert space
 */
export function constantToKet(constant: ConstantType): Ket {
  const constData = UNIVERSAL_CONSTANTS.find(c => c.symbol === constant);
  if (!constData) {
    throw new Error(`Unknown constant: ${constant}`);
  }
  
  // Create basis ket at the Fano point index (1-7, but ket indices are 0-7)
  // e₁ → index 1, e₂ → index 2, etc.
  return basisKet(constData.fanoPoint);
}

/**
 * Measure quantum ket in universal constant basis
 * Projects ket onto each constant basis and returns dominant regime
 */
export function measureRegime(ket: Ket): RegimeType {
  const projections: Array<{ constant: ConstantType; regime: RegimeType; magnitude: number }> = [];
  
  for (const constData of UNIVERSAL_CONSTANTS) {
    const basisKet = constantToKet(constData.symbol);
    const innerProd = ket.innerProduct(basisKet);
    const magnitude = Math.sqrt(innerProd.re * innerProd.re + innerProd.im * innerProd.im);
    
    projections.push({
      constant: constData.symbol,
      regime: constData.regime,
      magnitude
    });
  }
  
  // Find maximum projection
  const maxProj = projections.reduce((max, proj) => 
    proj.magnitude > max.magnitude ? proj : max
  );
  
  return maxProj.regime;
}

/**
 * Measure octonion in universal constant basis
 * Converts octonion to ket and measures regime
 */
export function measureRegimeFromOctonion(octonion: Octonion): RegimeType {
  // Convert octonion to ket
  const amplitudes = [
    { re: octonion.a0, im: 0 },
    { re: octonion.a1, im: 0 },
    { re: octonion.a2, im: 0 },
    { re: octonion.a3, im: 0 },
    { re: octonion.a4, im: 0 },
    { re: octonion.a5, im: 0 },
    { re: octonion.a6, im: 0 },
    { re: octonion.a7, im: 0 },
  ];
  
  const ket = new Ket(amplitudes).normalize();
  return measureRegime(ket);
}

/**
 * Get all projections for detailed analysis
 */
export function getAllProjections(ket: Ket): Array<{ constant: ConstantType; regime: RegimeType; magnitude: number }> {
  const projections: Array<{ constant: ConstantType; regime: RegimeType; magnitude: number }> = [];
  
  for (const constData of UNIVERSAL_CONSTANTS) {
    const basisKet = constantToKet(constData.symbol);
    const innerProd = ket.innerProduct(basisKet);
    const magnitude = Math.sqrt(innerProd.re * innerProd.re + innerProd.im * innerProd.im);
    
    projections.push({
      constant: constData.symbol,
      regime: constData.regime,
      magnitude
    });
  }
  
  // Sort by magnitude (descending)
  return projections.sort((a, b) => b.magnitude - a.magnitude);
}

/**
 * Get constant data by symbol
 */
export function getConstant(symbol: ConstantType): UniversalConstant {
  const constData = UNIVERSAL_CONSTANTS.find(c => c.symbol === symbol);
  if (!constData) {
    throw new Error(`Unknown constant: ${symbol}`);
  }
  return constData;
}



