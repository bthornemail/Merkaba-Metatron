/**
 * MCH Framework Helper Utilities
 * 
 * Utility functions for working with the MCH framework
 */

import { 
  MCHResult, 
  BettiNumbers, 
  MerkabaPrimitive, 
  getMerkabaPrimitiveMetadata 
} from '../types/mch-types';

/**
 * Format Betti numbers for display
 */
export function formatBettiNumbers(betti: BettiNumbers): string {
  return `β₀=${betti.beta0} β₁=${betti.beta1} β₂=${betti.beta2} β₃=${betti.beta3} β₄=${betti.beta4} β₅=${betti.beta5} β₆=${betti.beta6} β₇=${betti.beta7}`;
}

/**
 * Calculate total Betti number (sum of all dimensions)
 */
export function totalBettiNumbers(betti: BettiNumbers): number {
  return betti.beta0 + betti.beta1 + betti.beta2 + betti.beta3 +
         betti.beta4 + betti.beta5 + betti.beta6 + betti.beta7;
}

/**
 * Check if octonionic closure was reached
 */
export function hasOctonionicClosure(result: MCHResult): boolean {
  return result.octonionicClosure && result.closureLevel === 9;
}

/**
 * Get the improvement ratio (lifted H¹ / base H¹)
 * Returns Infinity if base H¹ is 0
 */
export function getImprovementRatio(result: MCHResult): number {
  if (result.baseH1 === 0) {
    return result.liftedH1 > 0 ? Infinity : 0;
  }
  return result.liftedH1 / result.baseH1;
}

/**
 * Get primitives applied at a specific layer
 */
export function getPrimitivesAtLayer(result: MCHResult, layer: number): MerkabaPrimitive[] {
  return result.layers
    .filter(l => l.layer === layer)
    .map(l => l.primitive);
}

/**
 * Get Betti numbers at a specific layer
 */
export function getBettiAtLayer(result: MCHResult, layer: number): BettiNumbers | null {
  const layerResult = result.layers.find(l => l.layer === layer);
  return layerResult ? layerResult.bettiNumbers : null;
}

/**
 * Calculate the change in Betti numbers between two layers
 */
export function getBettiChangeBetweenLayers(
  result: MCHResult,
  fromLayer: number,
  toLayer: number
): BettiNumbers | null {
  const from = getBettiAtLayer(result, fromLayer);
  const to = getBettiAtLayer(result, toLayer);
  
  if (!from || !to) {
    return null;
  }
  
  return {
    beta0: to.beta0 - from.beta0,
    beta1: to.beta1 - from.beta1,
    beta2: to.beta2 - from.beta2,
    beta3: to.beta3 - from.beta3,
    beta4: to.beta4 - from.beta4,
    beta5: to.beta5 - from.beta5,
    beta6: to.beta6 - from.beta6,
    beta7: to.beta7 - from.beta7
  };
}

/**
 * Get summary statistics for MCH result
 */
export function getMCHSummary(result: MCHResult): {
  baseH1: number;
  liftedH1: number;
  improvement: number | 'Infinity';
  closureLevel: number;
  octonionicClosure: boolean;
  totalPrimitives: number;
  totalLayers: number;
  totalBetti: number;
} {
  return {
    baseH1: result.baseH1,
    liftedH1: result.liftedH1,
    improvement: result.baseH1 === 0 && result.liftedH1 > 0 
      ? 'Infinity' 
      : getImprovementRatio(result),
    closureLevel: result.closureLevel,
    octonionicClosure: result.octonionicClosure,
    totalPrimitives: result.merkabaPrimitives.length,
    totalLayers: result.layers.length,
    totalBetti: totalBettiNumbers(result.liftedBettiNumbers)
  };
}

/**
 * Format MCH result as a readable string
 */
export function formatMCHResult(result: MCHResult): string {
  const summary = getMCHSummary(result);
  return `
MCH Framework Result
====================
Base H¹: ${summary.baseH1}
Lifted H¹: ${summary.liftedH1}
Improvement: ${summary.improvement === 'Infinity' ? '∞' : `${summary.improvement.toFixed(2)}x`}
Closure Level: ${summary.closureLevel}/9
Octonionic Closure: ${summary.octonionicClosure ? '✓' : '✗'}
Primitives Applied: ${summary.totalPrimitives}/21
Layers Applied: ${summary.totalLayers}
Total Betti: ${summary.totalBetti}

Betti Numbers: ${formatBettiNumbers(result.liftedBettiNumbers)}
  `.trim();
}

/**
 * Validate MCH result
 */
export function validateMCHResult(result: MCHResult): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Check closure level
  if (result.closureLevel < 0 || result.closureLevel > 9) {
    errors.push(`Invalid closure level: ${result.closureLevel}`);
  }
  
  // Check Betti numbers are non-negative
  const betti = result.liftedBettiNumbers;
  if (betti.beta0 < 0 || betti.beta1 < 0 || betti.beta2 < 0 || betti.beta3 < 0 ||
      betti.beta4 < 0 || betti.beta5 < 0 || betti.beta6 < 0 || betti.beta7 < 0) {
    errors.push('Betti numbers cannot be negative');
  }
  
  // Check primitives count
  if (result.merkabaPrimitives.length > 21) {
    errors.push(`Too many primitives: ${result.merkabaPrimitives.length}`);
  }
  
  // Check layer consistency
  if (result.layers.length !== result.merkabaPrimitives.length) {
    errors.push('Layer count does not match primitive count');
  }
  
  // Check octonionic closure consistency
  if (result.octonionicClosure && result.closureLevel !== 9) {
    errors.push('Octonionic closure should only be true at layer 9');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Compare two MCH results
 */
export function compareMCHResults(result1: MCHResult, result2: MCHResult): {
  baseH1Diff: number;
  liftedH1Diff: number;
  bettiDiff: BettiNumbers;
  closureLevelDiff: number;
} {
  return {
    baseH1Diff: result2.baseH1 - result1.baseH1,
    liftedH1Diff: result2.liftedH1 - result1.liftedH1,
    bettiDiff: {
      beta0: result2.liftedBettiNumbers.beta0 - result1.liftedBettiNumbers.beta0,
      beta1: result2.liftedBettiNumbers.beta1 - result1.liftedBettiNumbers.beta1,
      beta2: result2.liftedBettiNumbers.beta2 - result1.liftedBettiNumbers.beta2,
      beta3: result2.liftedBettiNumbers.beta3 - result1.liftedBettiNumbers.beta3,
      beta4: result2.liftedBettiNumbers.beta4 - result1.liftedBettiNumbers.beta4,
      beta5: result2.liftedBettiNumbers.beta5 - result1.liftedBettiNumbers.beta5,
      beta6: result2.liftedBettiNumbers.beta6 - result1.liftedBettiNumbers.beta6,
      beta7: result2.liftedBettiNumbers.beta7 - result1.liftedBettiNumbers.beta7
    },
    closureLevelDiff: result2.closureLevel - result1.closureLevel
  };
}

/**
 * Get primitive statistics
 */
export function getPrimitiveStatistics(result: MCHResult): {
  euclidean: number;
  platonic: number;
  archimedean: number;
  chiral: number;
  byLayer: Map<number, number>;
} {
  const euclidean = result.merkabaPrimitives.filter(p => {
    const meta = getMerkabaPrimitiveMetadata(p);
    return meta && (p === MerkabaPrimitive.POINT || p === MerkabaPrimitive.LINE || p === MerkabaPrimitive.PLANE);
  }).length;
  
  const platonic = result.merkabaPrimitives.filter(p => {
    const meta = getMerkabaPrimitiveMetadata(p);
    return meta && !meta.isChiral && (meta.vertices <= 20 && meta.faces <= 20);
  }).length;
  
  const archimedean = result.merkabaPrimitives.filter(p => {
    const meta = getMerkabaPrimitiveMetadata(p);
    return meta && !meta.isChiral && meta.vertices > 20;
  }).length;
  
  const chiral = result.merkabaPrimitives.filter(p => {
    const meta = getMerkabaPrimitiveMetadata(p);
    return meta && meta.isChiral;
  }).length;
  
  const byLayer = new Map<number, number>();
  for (const layer of result.layers) {
    byLayer.set(layer.layer, (byLayer.get(layer.layer) || 0) + 1);
  }
  
  return {
    euclidean,
    platonic,
    archimedean,
    chiral,
    byLayer
  };
}

