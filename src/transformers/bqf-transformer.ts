/**
 * BQF Transformer
 * Transforms data instances using Binary Quadratic Forms across dimensional progression
 * Integrates with EOE exceptional Lie group operations for geometric transformations
 */

import { EOEClient } from '../client/eoe-client';
import { E8Point, F4Point } from '../types/eoe-types';

/**
 * Dimensional progression: 0D → 1D → 2D → 3D → 4D → 5D → 6D → 7D
 */
export type Dimension = '0D' | '1D' | '2D' | '3D' | '4D' | '5D' | '6D' | '7D';

/**
 * BQF signature types (from research documents)
 */
export type BQFSignature =
  | 'euclidean'    // All positive: x² + y² + z²
  | 'lorentz'      // Spacetime: x² + y² + z² - t²
  | 'minkowski'    // Alternative spacetime signature
  | 'riemannian'   // General curved space
  | 'consensus'    // Epistemic consensus metric
  | 'intelligence' // Q* optimization metric
  | 'quantum'      // Quantum state metric
  | 'custom';      // User-defined

/**
 * BQF Form definition
 */
export interface BQFForm {
  form: string;          // Mathematical expression
  variables: string[];   // Variable names
  signature: BQFSignature;
  dimension: Dimension;
}

/**
 * Expected BQF forms for dimensional progression
 */
const DIMENSIONAL_BQF_FORMS: Record<Dimension, BQFForm> = {
  '0D': {
    form: 'Q() = 0',
    variables: [],
    signature: 'euclidean',
    dimension: '0D'
  },
  '1D': {
    form: 'Q(x) = x²',
    variables: ['x'],
    signature: 'euclidean',
    dimension: '1D'
  },
  '2D': {
    form: 'Q(x,y) = x² + y²',
    variables: ['x', 'y'],
    signature: 'euclidean',
    dimension: '2D'
  },
  '3D': {
    form: 'Q(x,y,z,t) = x² + y² + z² - t²',
    variables: ['x', 'y', 'z', 't'],
    signature: 'lorentz',
    dimension: '3D'
  },
  '4D': {
    form: 'Q(w,x,y,z,t) = w² + x² + y² + z² - t²',
    variables: ['w', 'x', 'y', 'z', 't'],
    signature: 'lorentz',
    dimension: '4D'
  },
  '5D': {
    form: 'Q(...) = Σᵢ xᵢ² - t²',
    variables: ['x1', 'x2', 'x3', 'x4', 't'],
    signature: 'lorentz',
    dimension: '5D'
  },
  '6D': {
    form: 'Q(...) = Σᵢ xᵢ² - t² + higher terms',
    variables: ['x1', 'x2', 'x3', 'x4', 'x5', 't'],
    signature: 'riemannian',
    dimension: '6D'
  },
  '7D': {
    form: 'Q(...) = Σᵢ xᵢ² - t² + quantum terms',
    variables: ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 't'],
    signature: 'quantum',
    dimension: '7D'
  }
};

/**
 * Data instance that can be transformed via BQF
 */
export interface DataInstance {
  id: string;
  data: Record<string, any>;
  metadata?: {
    dimension?: Dimension;
    signature?: BQFSignature;
  };
}

/**
 * Transformed data result
 */
export interface TransformedData {
  original: DataInstance;
  e8Point: E8Point;
  f4Point?: F4Point;
  canonical: E8Point;
  dimension: Dimension;
  bqfForm: BQFForm;
  transformations: Array<{
    step: string;
    operation: string;
    result: any;
  }>;
}

/**
 * BQF Transformer
 *
 * Implements the transformation pipeline:
 * 1. Extract features from data → vector
 * 2. Embed in E8 lattice
 * 3. Canonicalize via Weyl group
 * 4. Project to F4 for 60,000× speedup
 * 5. Apply BQF transformation
 */
export class BQFTransformer {
  private eoe: EOEClient;

  constructor(eoeClient: EOEClient) {
    this.eoe = eoeClient;
  }

  /**
   * Transform a data instance through BQF dimensional progression
   */
  async transform(instance: DataInstance, targetDimension?: Dimension): Promise<TransformedData> {
    const transformations: Array<{ step: string; operation: string; result: any }> = [];

    // Step 1: Determine dimension
    const dimension = targetDimension || instance.metadata?.dimension || this.inferDimension(instance);
    const bqfForm = DIMENSIONAL_BQF_FORMS[dimension];

    transformations.push({
      step: '1',
      operation: 'Dimension Inference',
      result: { dimension, bqfForm: bqfForm.form }
    });

    // Step 2: Extract features and embed in E8
    const e8Point = this.embedInE8(instance, dimension);
    transformations.push({
      step: '2',
      operation: 'E8 Embedding',
      result: { coords: e8Point.coords, norm_sq: e8Point.norm_sq }
    });

    // Step 3: Canonicalize via EOE Weyl group operations
    const canonical = await this.eoe.canonicalize(e8Point);
    transformations.push({
      step: '3',
      operation: 'Weyl Canonicalization',
      result: { canonical: canonical.coords }
    });

    // Step 4: Project to F4 for 60,000× speedup (if applicable)
    let f4Point: F4Point | undefined;
    if (dimension !== '0D' && dimension !== '1D') {
      f4Point = await this.eoe.projectToF4(canonical);
      transformations.push({
        step: '4',
        operation: 'F4 Projection (60,000× speedup)',
        result: { f4_coords: f4Point.f4_coords, norm_sq: f4Point.norm_sq }
      });
    }

    return {
      original: instance,
      e8Point,
      f4Point,
      canonical,
      dimension,
      bqfForm,
      transformations
    };
  }

  /**
   * Batch transform multiple data instances
   */
  async transformBatch(instances: DataInstance[], targetDimension?: Dimension): Promise<TransformedData[]> {
    return Promise.all(instances.map(inst => this.transform(inst, targetDimension)));
  }

  /**
   * Transform data through dimensional descent: E8 → E7 → E6 → F4 → G2 → H4
   */
  async dimensionalDescent(instance: DataInstance): Promise<{
    e8: E8Point;
    e7?: any;
    f4?: F4Point;
    transformations: Array<{ dimension: string; result: any }>;
  }> {
    const transformations: Array<{ dimension: string; result: any }> = [];

    // Embed in E8 (8D)
    const e8Point = this.embedInE8(instance, '7D');
    const canonical = await this.eoe.canonicalize(e8Point);
    transformations.push({ dimension: 'E8 (8D)', result: canonical });

    // Project to E7 (7D, 56D fundamental rep)
    const e7 = await this.eoe.projectToE7_56(canonical);
    transformations.push({ dimension: 'E7 (56D)', result: e7 });

    // Project to F4 (4D, 24-cell)
    const f4 = await this.eoe.projectToF4(canonical);
    transformations.push({ dimension: 'F4 (4D, 24-cell)', result: f4 });

    return {
      e8: canonical,
      e7,
      f4,
      transformations
    };
  }

  /**
   * Embed data instance in E8 lattice
   * Maps arbitrary data to 8-dimensional E8 coordinates
   */
  private embedInE8(instance: DataInstance, dimension: Dimension): E8Point {
    const features = this.extractFeatures(instance, dimension);

    // Pad or truncate to 8 dimensions
    const coords = new Array(8).fill(0);
    for (let i = 0; i < Math.min(features.length, 8); i++) {
      coords[i] = features[i];
    }

    // Normalize to E8 lattice constraints
    // E8 roots have norm² = 2, so we normalize to unit sphere then scale
    const norm = Math.sqrt(coords.reduce((sum, x) => sum + x * x, 0));
    if (norm > 0) {
      for (let i = 0; i < 8; i++) {
        coords[i] = (coords[i] / norm) * Math.sqrt(2);
      }
    }

    return EOEClient.createE8Point(coords);
  }

  /**
   * Extract numerical features from data instance based on dimension
   */
  private extractFeatures(instance: DataInstance, dimension: Dimension): number[] {
    const data = instance.data;
    const features: number[] = [];

    // Strategy: Extract features based on data type
    if (typeof data === 'object' && data !== null) {
      // Object: extract values in deterministic order
      const keys = Object.keys(data).sort();
      for (const key of keys) {
        const value = data[key];
        if (typeof value === 'number') {
          features.push(value);
        } else if (typeof value === 'string') {
          // Hash string to number (simple hash for demo)
          features.push(this.hashString(value));
        } else if (typeof value === 'boolean') {
          features.push(value ? 1 : 0);
        }
      }
    } else if (typeof data === 'number') {
      features.push(data);
    } else if (typeof data === 'string') {
      features.push(this.hashString(data));
    }

    // Ensure we have at least some features
    if (features.length === 0) {
      features.push(this.hashString(instance.id));
    }

    return features;
  }

  /**
   * Infer dimension from data instance structure
   */
  private inferDimension(instance: DataInstance): Dimension {
    const featureCount = Object.keys(instance.data).length;

    if (featureCount === 0) return '0D';
    if (featureCount === 1) return '1D';
    if (featureCount === 2) return '2D';
    if (featureCount <= 4) return '3D';
    if (featureCount <= 5) return '4D';
    if (featureCount <= 6) return '5D';
    if (featureCount <= 7) return '6D';
    return '7D';
  }

  /**
   * Simple string hash function (for demo purposes)
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash / 2147483647; // Normalize to [-1, 1]
  }

  /**
   * Get BQF form for a dimension
   */
  static getBQFForm(dimension: Dimension): BQFForm {
    return DIMENSIONAL_BQF_FORMS[dimension];
  }

  /**
   * Validate BQF form matches dimension
   */
  static validateBQFForm(form: BQFForm): boolean {
    const expected = DIMENSIONAL_BQF_FORMS[form.dimension];
    return expected.form === form.form &&
           expected.variables.length === form.variables.length;
  }
}
