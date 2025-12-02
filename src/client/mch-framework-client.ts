/**
 * MCH Framework Client
 * 
 * TypeScript client for the Unified Merkaba–CST–Hopf Framework.
 * Extends the H¹ cohomology calculator with 9-layer Hopf ascent mechanism.
 */

import { H1CohomologyClient, ChainComplex, CechComplex, CohomologyResult } from './h1-cohomology-client';
import {
  MCHResult,
  MCHOptions,
  HopfLayerResult,
  BettiNumbers,
  BettiChange,
  MerkabaPrimitive,
  HopfFibrationType,
  OctonionicClosure,
  ChiralTransformation,
  getPrimitivesForLayer,
  getMerkabaPrimitiveMetadata
} from '../types/mch-types';
import { JSONRPCRequest, JSONRPCResponse } from '../types/eoe-types';

/**
 * MCH Framework Client
 * 
 * Provides TypeScript interface for MCH framework operations.
 * Extends H¹ cohomology calculator with Hopf lifts and Merkaba primitives.
 */
export class MCHFrameworkClient {
  private h1Client: H1CohomologyClient;
  private baseUrl: string;
  private timeout: number;
  private requestId: number;

  constructor(
    h1Client: H1CohomologyClient,
    config: { host?: string; port?: number; timeout?: number } = {}
  ) {
    this.h1Client = h1Client;
    const host = config.host || 'localhost';
    const port = config.port || 8080;
    this.baseUrl = `http://${host}:${port}`;
    this.timeout = config.timeout || 30000;
    this.requestId = 0;
  }

  /**
   * Main entry point: Perform full MCH ascent
   * 
   * Applies 9-layer Hopf ascent with Merkaba primitives to solve H¹ Zero Problem.
   */
  async mchAscend(
    program: string | any[],
    options: MCHOptions = {}
  ): Promise<MCHResult> {
    const {
      includeAllLayers = true,
      targetClosure = 'octonionic',
      includeChiral = true,
      verbose = false
    } = options;

    // Step 1: Compute base H¹ (existing functionality)
    const baseResult = await this.h1Client.computeH1FromCode(program);
    const baseH1 = baseResult.cohomology.h1;
    const baseBettiNumbers = this.cohomologyToBettiNumbers(baseResult.cohomology);

    if (verbose) {
      console.log(`Base H¹: ${baseH1}`);
      console.log(`Base Betti numbers:`, baseBettiNumbers);
    }

    // Step 2: Apply MCH ascent layers
    const layers: HopfLayerResult[] = [];
    let currentComplex = baseResult.chainComplex;
    let currentBetti = baseBettiNumbers;
    let closureLevel = 0;

    // Layers 0-2: Euclidean primitives
    for (let layer = 0; layer <= 2; layer++) {
      const primitives = getPrimitivesForLayer(layer);
      for (const primitive of primitives) {
        const result = await this.applyHopfLift(currentComplex, layer, primitive);
        currentComplex = result.complex;
        currentBetti = this.applyBettiChange(currentBetti, result.bettiChange);
        
        layers.push({
          layer,
          primitive,
          bettiNumbers: { ...currentBetti },
          homologyChange: result.bettiChange
        });

        closureLevel = layer;
      }
    }

    // Layers 3-7: Platonic solids (5 layers)
    for (let layer = 3; layer <= 7; layer++) {
      const primitives = getPrimitivesForLayer(layer);
      for (const primitive of primitives) {
        const result = await this.applyHopfLift(currentComplex, layer, primitive);
        currentComplex = result.complex;
        currentBetti = this.applyBettiChange(currentBetti, result.bettiChange);
        
        layers.push({
          layer,
          primitive,
          bettiNumbers: { ...currentBetti },
          homologyChange: result.bettiChange
        });

        closureLevel = layer;
      }
    }

    // Layer 8: Non-chiral Archimedean solids (shared Hopf)
    const layer8Primitives = getPrimitivesForLayer(8);
    if (layer8Primitives.length > 0) {
      // Apply shared Hopf lift for all 11 non-chiral Archimedeans
      const result = await this.applyHopfLift(currentComplex, 8);
      currentComplex = result.complex;
      currentBetti = this.applyBettiChange(currentBetti, result.bettiChange);
      
      layers.push({
        layer: 8,
        primitive: layer8Primitives[0], // Representative
        bettiNumbers: { ...currentBetti },
        homologyChange: result.bettiChange
      });

      closureLevel = 8;
    }

    // Layer 9: Chiral snub solids (octonionic closure)
    let octonionicClosure: OctonionicClosure | undefined;
    let chiralTransformation: ChiralTransformation | undefined;

    if (includeChiral && targetClosure === 'octonionic') {
      const layer9Primitives = getPrimitivesForLayer(9);
      const result = await this.computeOctonionicClosure(currentComplex);
      
      octonionicClosure = result;
      currentBetti = result.bettiNumbers;
      closureLevel = 9;

      // Chiral transformation
      chiralTransformation = {
        dextral: {
          s7: 1,  // First copy of S⁷
          s3: 1   // First copy of S³
        },
        sinistral: {
          s7: 1,  // Second copy of S⁷
          s3: 1   // Second copy of S³
        },
        bettiShift: {
          beta1ToBeta3: currentBetti.beta3,
          beta1ToBeta7: currentBetti.beta7
        }
      };

      layers.push({
        layer: 9,
        primitive: layer9Primitives[0],
        bettiNumbers: { ...currentBetti },
        homologyChange: {
          beta1: -currentBetti.beta1,  // β₁ collapses
          beta3: currentBetti.beta3,   // → β₃
          beta7: currentBetti.beta7    // → β₇
        }
      });
    }

    // Compute lifted H¹ (β₁ after ascent)
    const liftedH1 = currentBetti.beta1;

    // Collect all primitives applied
    const merkabaPrimitives = layers.map(l => l.primitive);

    return {
      baseH1,
      baseBettiNumbers,
      liftedH1,
      liftedBettiNumbers: currentBetti,
      closureLevel,
      octonionicClosure: octonionicClosure?.reached || false,
      merkabaPrimitives,
      layers,
      chiralTransformation
    };
  }

  /**
   * Apply a single Hopf lift
   * 
   * Applies a Hopf fibration to lift homology to a higher dimension.
   */
  async applyHopfLift(
    complex: ChainComplex,
    layer: number,
    primitive?: MerkabaPrimitive
  ): Promise<{
    complex: ChainComplex;
    bettiChange: BettiChange;
    layer: number;
    primitive?: MerkabaPrimitive;
  }> {
    return this.call<{
      complex: ChainComplex;
      bettiChange: BettiChange;
      layer: number;
      primitive?: MerkabaPrimitive;
    }>('hopflift', {
      complex,
      layer,
      primitive
    });
  }

  /**
   * Add a Merkaba primitive to the complex
   * 
   * Integrates a Merkaba geometric primitive into the chain complex.
   */
  async addMerkabaPrimitive(
    complex: ChainComplex,
    primitive: MerkabaPrimitive
  ): Promise<ChainComplex> {
    return this.call<ChainComplex>('merkaba_primitive', {
      complex,
      primitive
    });
  }

  /**
   * Compute octonionic closure
   * 
   * Applies the final chiral transformation (S⁷² × S³²) to reach octonionic closure.
   */
  async computeOctonionicClosure(
    complex: ChainComplex
  ): Promise<OctonionicClosure> {
    return this.call<OctonionicClosure>('octonionic_closure', {
      complex
    });
  }

  /**
   * Convert cohomology result to Betti numbers
   */
  private cohomologyToBettiNumbers(cohomology: CohomologyResult): BettiNumbers {
    return {
      beta0: 1,  // Connected (assumed)
      beta1: cohomology.beta1,
      beta2: 0,  // Not computed in base H¹
      beta3: 0,
      beta4: 0,
      beta5: 0,
      beta6: 0,
      beta7: 0
    };
  }

  /**
   * Apply Betti number change
   */
  private applyBettiChange(
    current: BettiNumbers,
    change: BettiChange
  ): BettiNumbers {
    return {
      beta0: current.beta0 + (change.beta0 || 0),
      beta1: current.beta1 + (change.beta1 || 0),
      beta2: current.beta2 + (change.beta2 || 0),
      beta3: current.beta3 + (change.beta3 || 0),
      beta4: current.beta4 + (change.beta4 || 0),
      beta5: current.beta5 + (change.beta5 || 0),
      beta6: current.beta6 + (change.beta6 || 0),
      beta7: current.beta7 + (change.beta7 || 0)
    };
  }

  /**
   * Make JSON-RPC call
   */
  private async call<T>(method: string, params: Record<string, any> = {}): Promise<T> {
    const id = ++this.requestId;
    const request: JSONRPCRequest = {
      jsonrpc: '2.0',
      id,
      method: `mch.${method}`,
      params
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/rpc`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: JSONRPCResponse<T> = await response.json();

      if (data.error) {
        throw new Error(`RPC Error: ${data.error.message} (${data.error.code})`);
      }

      if (data.id !== id) {
        throw new Error(`Response ID mismatch: expected ${id}, got ${data.id}`);
      }

      return data.result as T;
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`);
      }
      throw error;
    }
  }

  /**
   * Health check
   */
  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

/**
 * Example usage
 */
export async function exampleMCHAscent() {
  const h1Client = new H1CohomologyClient();
  const mchClient = new MCHFrameworkClient(h1Client);

  // Simple Scheme program
  const code = `
    (define (factorial n)
      (if (= n 0)
          1
          (* n (factorial (- n 1)))))
  `;

  // Perform MCH ascent
  const result = await mchClient.mchAscend(code, {
    includeAllLayers: true,
    targetClosure: 'octonionic',
    includeChiral: true,
    verbose: true
  });

  console.log('Base H¹:', result.baseH1);
  console.log('Lifted H¹:', result.liftedH1);
  console.log('Closure Level:', result.closureLevel);
  console.log('Octonionic Closure:', result.octonionicClosure);
  console.log('Betti Numbers:', result.liftedBettiNumbers);
  console.log('Layers Applied:', result.layers.length);
}

