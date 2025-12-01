/**
 * Quantum Ket Operations
 * 
 * Quantum states in 8D Hilbert space H = C^8
 * |ψ⟩ = α₀|0⟩ + α₁|1⟩ + ... + α₇|7⟩
 * where αᵢ ∈ C and Σ|αᵢ|² = 1 (normalization)
 */

export interface Complex {
  re: number;  // Real part
  im: number;  // Imaginary part
}

export class Ket {
  /**
   * 8 complex amplitudes (one for each basis state)
   */
  public amplitudes: Complex[];

  constructor(amplitudes: Complex[] | number[]) {
    if (amplitudes.length !== 8) {
      throw new Error('Ket must have exactly 8 amplitudes');
    }
    
    // Convert number array to Complex array if needed
    if (typeof amplitudes[0] === 'number') {
      this.amplitudes = (amplitudes as number[]).map(re => ({ re, im: 0 }));
    } else {
      this.amplitudes = amplitudes as Complex[];
    }
  }

  /**
   * Get amplitude at index i
   */
  getAmplitude(i: number): Complex {
    if (i < 0 || i >= 8) {
      throw new Error(`Index ${i} out of range [0, 7]`);
    }
    return this.amplitudes[i];
  }

  /**
   * Set amplitude at index i
   */
  setAmplitude(i: number, amplitude: Complex): void {
    if (i < 0 || i >= 8) {
      throw new Error(`Index ${i} out of range [0, 7]`);
    }
    this.amplitudes[i] = amplitude;
  }

  /**
   * Compute norm squared: Σ|αᵢ|²
   */
  normSquared(): number {
    return this.amplitudes.reduce((sum, amp) => {
      const magnitudeSq = amp.re * amp.re + amp.im * amp.im;
      return sum + magnitudeSq;
    }, 0);
  }

  /**
   * Compute norm: √(Σ|αᵢ|²)
   */
  norm(): number {
    return Math.sqrt(this.normSquared());
  }

  /**
   * Normalize the ket so that Σ|αᵢ|² = 1
   */
  normalize(): Ket {
    const n = this.norm();
    if (n === 0) {
      // Return uniform superposition if zero
      const uniform = 1 / Math.sqrt(8);
      return new Ket(Array(8).fill({ re: uniform, im: 0 }));
    }
    
    const normalized = this.amplitudes.map(amp => ({
      re: amp.re / n,
      im: amp.im / n
    }));
    
    return new Ket(normalized);
  }

  /**
   * Measure in computational basis
   * Returns the index of the measured state and its probability
   */
  measure(): { index: number; probability: number } {
    const probabilities = this.amplitudes.map(amp => {
      const magnitudeSq = amp.re * amp.re + amp.im * amp.im;
      return magnitudeSq;
    });
    
    // Normalize probabilities (should sum to 1 if ket is normalized)
    const total = probabilities.reduce((sum, p) => sum + p, 0);
    const normalizedProbs = probabilities.map(p => p / total);
    
    // Sample according to probabilities
    const random = Math.random();
    let cumulative = 0;
    for (let i = 0; i < 8; i++) {
      cumulative += normalizedProbs[i];
      if (random <= cumulative) {
        return { index: i, probability: normalizedProbs[i] };
      }
    }
    
    // Fallback (shouldn't happen)
    return { index: 7, probability: normalizedProbs[7] };
  }

  /**
   * Project onto another ket (inner product)
   */
  innerProduct(other: Ket): Complex {
    if (other.amplitudes.length !== 8) {
      throw new Error('Kets must have same dimension');
    }
    
    let re = 0;
    let im = 0;
    
    for (let i = 0; i < 8; i++) {
      const a = this.amplitudes[i];
      const b = other.amplitudes[i];
      // ⟨a|b⟩ = Σ a*ᵢ bᵢ where a* is complex conjugate
      re += a.re * b.re + a.im * b.im;  // Real part of a*·b
      im += a.re * b.im - a.im * b.re;  // Imaginary part of a*·b
    }
    
    return { re, im };
  }

  /**
   * Compute probability of measuring in a given basis state
   */
  probability(index: number): number {
    if (index < 0 || index >= 8) {
      return 0;
    }
    const amp = this.amplitudes[index];
    return amp.re * amp.re + amp.im * amp.im;
  }

  /**
   * Convert to array of real numbers (magnitudes)
   */
  toMagnitudeArray(): number[] {
    return this.amplitudes.map(amp => 
      Math.sqrt(amp.re * amp.re + amp.im * amp.im)
    );
  }

  /**
   * Convert to array of probabilities
   */
  toProbabilityArray(): number[] {
    const total = this.normSquared();
    if (total === 0) {
      return Array(8).fill(1 / 8);
    }
    return this.amplitudes.map(amp => {
      const magnitudeSq = amp.re * amp.re + amp.im * amp.im;
      return magnitudeSq / total;
    });
  }
}

/**
 * Create a basis ket |i⟩ (all zeros except 1 at position i)
 */
export function basisKet(i: number): Ket {
  if (i < 0 || i >= 8) {
    throw new Error(`Index ${i} out of range [0, 7]`);
  }
  const amplitudes = Array(8).fill({ re: 0, im: 0 });
  amplitudes[i] = { re: 1, im: 0 };
  return new Ket(amplitudes);
}

/**
 * Create uniform superposition (all amplitudes equal)
 */
export function uniformKet(): Ket {
  const amplitude = 1 / Math.sqrt(8);
  return new Ket(Array(8).fill({ re: amplitude, im: 0 }));
}

/**
 * Create ket from real array
 */
export function ketFromArray(arr: number[]): Ket {
  if (arr.length !== 8) {
    throw new Error('Array must have exactly 8 elements');
  }
  return new Ket(arr.map(re => ({ re, im: 0 })));
}

