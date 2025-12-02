/**
 * WordNet to Fano Point Mapper
 * 
 * Simplified WordNet integration that maps words to Fano plane points
 * based on semantic depth and geometric relationships.
 * 
 * Full WordNet has ~200,000 word-sense pairs organized hierarchically.
 * This implementation uses a hash table for common geometric terms.
 */

import { FanoPoint } from './fano-plane';

/**
 * WordNet depth ranges mapped to Fano points
 * Depth 0-20, where 0 is root (entity, thing)
 */
const DEPTH_TO_FANO: Array<{ min: number; max: number; point: FanoPoint }> = [
  { min: 0, max: 0, point: 'e1' },   // Root: entity, thing
  { min: 1, max: 3, point: 'e1' },    // object, shape, solid
  { min: 4, max: 6, point: 'e2' },    // polyhedron, regular
  { min: 7, max: 9, point: 'e3' },    // cube, tetrahedron
  { min: 10, max: 12, point: 'e4' },  // operation, transform
  { min: 13, max: 15, point: 'e5' },  // truncate, snub
  { min: 16, max: 18, point: 'e6' },  // attribute, color
  { min: 19, max: 20, point: 'e7' },  // specific, instance
];

/**
 * Common geometric terms mapped directly to Fano points
 */
const GEOMETRIC_TERMS: Record<string, FanoPoint> = {
  // Basic shapes
  'point': 'e1',
  'line': 'e1',
  'plane': 'e1',
  'shape': 'e1',
  'solid': 'e1',
  'object': 'e1',
  
  // Polyhedra
  'polyhedron': 'e2',
  'regular': 'e2',
  'platonic': 'e2',
  'archimedean': 'e2',
  
  // Specific solids
  'tetrahedron': 'e3',
  'cube': 'e3',
  'octahedron': 'e3',
  'dodecahedron': 'e3',
  'icosahedron': 'e3',
  'truncated': 'e3',
  
  // Operations
  'create': 'e4',
  'make': 'e4',
  'build': 'e4',
  'transform': 'e4',
  'operation': 'e4',
  'apply': 'e4',
  'truncate': 'e1',
  'dual': 'e2',
  'snub': 'e4',  // e1 * e2 = e4
  'rectify': 'e1',
  
  // Attributes
  'golden': 'e6',
  'color': 'e6',
  'attribute': 'e6',
  'property': 'e6',
  'ratio': 'e6',
  
  // Specific instances
  'merkaba': 'e7',
  'flower': 'e7',
  'life': 'e7',
  'specific': 'e7',
  'instance': 'e7',
};

/**
 * Mathematical constants mapped to Fano points
 */
const MATH_CONSTANTS: Record<string, FanoPoint> = {
  'phi': 'e4',
  'golden': 'e4',
  'ratio': 'e4',
  'pi': 'e5',
  'euler': 'e6',
  'e': 'e6',
};

/**
 * Action words that indicate alternation type
 */
const UNIVERSAL_WORDS = ['all', 'every', 'everyone', 'consensus', 'agree', 'unanimous'];
const EXISTENTIAL_WORDS = ['some', 'any', 'possible', 'interpret', 'maybe', 'perhaps'];

/**
 * Map word to Fano point
 */
export function wordToFano(word: string): FanoPoint {
  const normalized = word.toLowerCase().trim();
  
  // Check geometric terms first
  if (GEOMETRIC_TERMS[normalized]) {
    return GEOMETRIC_TERMS[normalized];
  }
  
  // Check math constants
  if (MATH_CONSTANTS[normalized]) {
    return MATH_CONSTANTS[normalized];
  }
  
  // Default: use first character hash mod 7 + 1 to get e1-e7
  const hash = normalized.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const fanoIndex = (hash % 7) + 1;
  return `e${fanoIndex}` as FanoPoint;
}

/**
 * Map phrase to Fano point sequence
 */
export function phraseToFano(phrase: string): FanoPoint[] {
  const words = phrase.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  return words.map(wordToFano);
}

/**
 * Check if word indicates universal alternation (∀)
 */
export function isUniversalWord(word: string): boolean {
  return UNIVERSAL_WORDS.includes(word.toLowerCase());
}

/**
 * Check if word indicates existential alternation (∃)
 */
export function isExistentialWord(word: string): boolean {
  return EXISTENTIAL_WORDS.includes(word.toLowerCase());
}

/**
 * Determine alternation type from phrase
 */
export type AlternationType = 'universal' | 'existential' | 'none';

export function getAlternationType(phrase: string): AlternationType {
  const words = phrase.toLowerCase().split(/\s+/);
  
  for (const word of words) {
    if (isUniversalWord(word)) {
      return 'universal';
    }
    if (isExistentialWord(word)) {
      return 'existential';
    }
  }
  
  return 'none';
}

/**
 * Extract geometric command from natural language
 */
export interface GeometricCommand {
  operation: 'create' | 'transform' | 'query';
  target: string;
  attributes: string[];
  alternation: AlternationType;
  geometricOp?: 'truncate' | 'dual' | 'snub' | 'rectify';
}

export function parseGeometricCommand(phrase: string): GeometricCommand {
  const words = phrase.toLowerCase().split(/\s+/);
  const alternation = getAlternationType(phrase);
  
  // Find operation
  let operation: 'create' | 'transform' | 'query' = 'query';
  const operationWords = ['create', 'make', 'build', 'generate'];
  const transformWords = ['transform', 'apply', 'truncate', 'dual', 'snub'];
  
  for (const word of words) {
    if (operationWords.includes(word)) {
      operation = 'create';
      break;
    }
    if (transformWords.includes(word)) {
      operation = 'transform';
      break;
    }
  }
  
  // Find target (polyhedron name) - expanded list with variations
  const polyhedraMap: Record<string, string> = {
    // Full names
    'tetrahedron': 'tetrahedron',
    'cube': 'cube',
    'octahedron': 'octahedron',
    'dodecahedron': 'dodecahedron',
    'icosahedron': 'icosahedron',
    'truncated-tetrahedron': 'truncated-tetrahedron',
    'cuboctahedron': 'cuboctahedron',
    'truncated-cube': 'truncated-cube',
    'truncated-octahedron': 'truncated-octahedron',
    'rhombicuboctahedron': 'rhombicuboctahedron',
    'truncated-cuboctahedron': 'truncated-cuboctahedron',
    'icosidodecahedron': 'icosidodecahedron',
    'truncated-dodecahedron': 'truncated-dodecahedron',
    'truncated-icosahedron': 'truncated-icosahedron',
    'rhombicosidodecahedron': 'rhombicosidodecahedron',
    'truncated-icosidodecahedron': 'truncated-icosidodecahedron',
    'snub-cube': 'snub-cube',
    'snub-dodecahedron': 'snub-dodecahedron',
    // Short names and variations
    'tetra': 'tetrahedron',
    'hexahedron': 'cube',
    'hexa': 'cube',
    'octa': 'octahedron',
    'dodeca': 'dodecahedron',
    'icosa': 'icosahedron',
    'truncated-tetra': 'truncated-tetrahedron',
    'truncated-octa': 'truncated-octahedron',
    'truncated-dodeca': 'truncated-dodecahedron',
    'truncated-icosa': 'truncated-icosahedron',
    'snubbed-cube': 'snub-cube',
    'snubbed-dodecahedron': 'snub-dodecahedron',
    'snubbed-dodeca': 'snub-dodecahedron'
  };
  
  let target = 'point';
  let foundOperation: string | null = null;
  
  // Check for geometric operations first
  const operationKeywords: Record<string, string> = {
    'truncate': 'truncate',
    'truncated': 'truncate',
    'dual': 'dual',
    'snub': 'snub',
    'snubbed': 'snub',
    'rectify': 'rectify',
    'rectified': 'rectify'
  };
  
  for (const word of words) {
    // Check for operations
    if (operationKeywords[word]) {
      foundOperation = operationKeywords[word];
    }
    // Check for polyhedra
    if (polyhedraMap[word]) {
      target = polyhedraMap[word];
    }
  }
  
  // If operation found but no target, try to infer from context
  if (foundOperation && target === 'point') {
    // Look for common patterns like "truncated cube" or "snub dodecahedron"
    for (let i = 0; i < words.length - 1; i++) {
      const combined = `${words[i]}-${words[i+1]}`;
      if (polyhedraMap[combined]) {
        target = polyhedraMap[combined];
        break;
      }
    }
  }
  
  // Find attributes
  const attributes: string[] = [];
  const attributeWords = ['golden', 'snubbed', 'truncated', 'dual'];
  for (const word of words) {
    if (attributeWords.includes(word)) {
      attributes.push(word);
    }
  }
  
  return {
    operation,
    target,
    attributes,
    alternation,
    geometricOp: foundOperation as 'truncate' | 'dual' | 'snub' | 'rectify' | undefined
  };
}

