/**
 * Universal Binary Waveform Transformer
 * 
 * Transforms between different signal representations:
 * - Analog (continuous time signal)
 * - Quantum (superposition state)
 * - Digital (sampled discrete signal)
 * - Binary (bitstring)
 * - Float (IEEE 754 representation)
 * 
 * All transformations go through quantum representation as intermediate form.
 */

import { Ket, ketFromArray } from './quantum';

/**
 * Convert analog signal to quantum ket (Wavization)
 * 
 * Samples the continuous signal and creates a quantum superposition
 */
export function analogToQuantum(signal: Float32Array, sampleRate: number = 44100): Ket {
  if (signal.length === 0) {
    return ketFromArray([0, 0, 0, 0, 0, 0, 0, 0]);
  }
  
  // Take 8 samples (or pad/truncate to 8)
  const samples: number[] = [];
  const step = Math.max(1, Math.floor(signal.length / 8));
  
  for (let i = 0; i < 8; i++) {
    const idx = Math.min(i * step, signal.length - 1);
    samples.push(signal[idx]);
  }
  
  // Normalize to unit vector
  const norm = Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0));
  if (norm === 0) {
    return ketFromArray([1, 0, 0, 0, 0, 0, 0, 0]);
  }
  
  const normalized = samples.map(s => s / norm);
  return ketFromArray(normalized);
}

/**
 * Convert quantum ket to binary representation (Measurement + Quantization)
 * 
 * Measures the ket and quantizes the result to n bits
 */
export function quantumToBinary(ket: Ket, nBits: number = 8): Uint8Array {
  // Measure the ket
  const { index } = ket.measure();
  
  // Convert index to binary
  const binary = new Uint8Array(nBits);
  let value = index;
  
  for (let i = nBits - 1; i >= 0; i--) {
    binary[i] = value & 1;
    value >>= 1;
  }
  
  return binary;
}

/**
 * Convert binary bitstring to float (IEEE 754 interpretation)
 * 
 * Interprets bits as IEEE 754 single-precision float
 */
export function binaryToFloat(bits: Uint8Array): number {
  if (bits.length < 32) {
    // Pad to 32 bits
    const padded = new Uint8Array(32);
    padded.set(bits, 32 - bits.length);
    return binaryToFloat(padded);
  }
  
  // Take first 32 bits for single precision
  const view = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < 32; i++) {
    const byteIdx = Math.floor(i / 8);
    const bitIdx = i % 8;
    if (bits[i]) {
      view.setUint8(byteIdx, view.getUint8(byteIdx) | (1 << (7 - bitIdx)));
    }
  }
  
  return view.getFloat32(0, true);  // Little-endian
}

/**
 * Convert float to binary (IEEE 754 encoding)
 */
export function floatToBinary(f: number): Uint8Array {
  const view = new DataView(new ArrayBuffer(4));
  view.setFloat32(0, f, true);  // Little-endian
  
  const bytes = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    bytes[i] = view.getUint8(i);
  }
  
  // Convert bytes to bit array (32 bits)
  const bits = new Uint8Array(32);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 8; j++) {
      bits[i * 8 + j] = (bytes[i] >> (7 - j)) & 1;
    }
  }
  
  return bits;
}

/**
 * Convert float to quantum ket
 * 
 * Encodes float as quantum state using sign, exponent, mantissa
 */
export function floatToQuantum(f: number): Ket {
  const bits = floatToBinary(f);
  
  // Use first 8 bits to create ket amplitudes
  const amplitudes: number[] = [];
  for (let i = 0; i < 8; i++) {
    // Convert bit pattern to amplitude (-1 or 1)
    amplitudes.push(bits[i] ? 1 : -1);
  }
  
  // Normalize
  const norm = Math.sqrt(amplitudes.reduce((sum, a) => sum + a * a, 0));
  if (norm === 0) {
    return ketFromArray([1, 0, 0, 0, 0, 0, 0, 0]);
  }
  
  const normalized = amplitudes.map(a => a / norm);
  return ketFromArray(normalized);
}

/**
 * Convert quantum ket to analog signal (Inverse Wavization)
 * 
 * Synthesizes continuous signal from quantum state
 */
export function quantumToAnalog(ket: Ket, length: number = 1024, sampleRate: number = 44100): Float32Array {
  const signal = new Float32Array(length);
  const probs = ket.toProbabilityArray();
  
  // Generate signal based on probabilities
  // Each amplitude contributes a frequency component
  for (let i = 0; i < length; i++) {
    let sample = 0;
    const t = i / sampleRate;
    
    for (let j = 0; j < 8; j++) {
      const amp = ket.getAmplitude(j);
      const magnitude = Math.sqrt(amp.re * amp.re + amp.im * amp.im);
      const phase = Math.atan2(amp.im, amp.re);
      const freq = (j + 1) * 440;  // A4 = 440 Hz, harmonics
      
      sample += magnitude * Math.cos(2 * Math.PI * freq * t + phase);
    }
    
    signal[i] = sample / 8;  // Normalize
  }
  
  return signal;
}

/**
 * Complete transformation chain: Analog → Quantum → Binary → Float
 */
export function analogToFloat(signal: Float32Array): number {
  const ket = analogToQuantum(signal);
  const binary = quantumToBinary(ket, 32);
  return binaryToFloat(binary);
}

/**
 * Complete transformation chain: Float → Binary → Quantum → Analog
 */
export function floatToAnalog(f: number, length: number = 1024): Float32Array {
  const ket = floatToQuantum(f);
  return quantumToAnalog(ket, length);
}

/**
 * Transform between any two formats
 */
export type SignalFormat = 'analog' | 'quantum' | 'binary' | 'float';

export function transform(
  input: Float32Array | Ket | Uint8Array | number,
  fromFormat: SignalFormat,
  toFormat: SignalFormat
): Float32Array | Ket | Uint8Array | number {
  // Convert to quantum as intermediate
  let ket: Ket;
  
  switch (fromFormat) {
    case 'analog':
      ket = analogToQuantum(input as Float32Array);
      break;
    case 'quantum':
      ket = input as Ket;
      break;
    case 'binary':
      const f = binaryToFloat(input as Uint8Array);
      ket = floatToQuantum(f);
      break;
    case 'float':
      ket = floatToQuantum(input as number);
      break;
  }
  
  // Convert from quantum to target format
  switch (toFormat) {
    case 'analog':
      return quantumToAnalog(ket);
    case 'quantum':
      return ket;
    case 'binary':
      return quantumToBinary(ket, 32);
    case 'float':
      const binary = quantumToBinary(ket, 32);
      return binaryToFloat(binary);
  }
}



