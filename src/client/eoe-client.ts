/**
 * EOE JSON-RPC Client
 * TypeScript client for Epistemic Observability Engine
 * Implements JSON-RPC 2.0 protocol for communication with Racket backend
 */

import {
  E8Point,
  F4Point,
  F4Distance,
  Cell24Render,
  E7Vector56,
  E7GenerationDistance,
  UKStateUpdate,
  OctonionProduct,
  H4ZoomResult,
  Cell600Render,
  QStarResult,
  SemanticResolution,
  SemanticRegistration,
  RoleAudit,
  ZKCanonicalizationResult,
  ZKVerificationResult,
  AccessGrant,
  HealthStatus,
  Metrics,
  JSONRPCRequest,
  JSONRPCResponse,
} from '../types/eoe-types';

export interface EOEClientConfig {
  host?: string;
  port?: number;
  timeout?: number;  // milliseconds
}

export class EOEClient {
  private host: string;
  private port: number;
  private timeout: number;
  private requestId: number;
  private baseUrl: string;

  constructor(config: EOEClientConfig = {}) {
    this.host = config.host || 'localhost';
    this.port = config.port || 8080;
    this.timeout = config.timeout || 30000;  // 30s default
    this.requestId = 0;
    this.baseUrl = `http://${this.host}:${this.port}`;
  }

  // ==============================================================================
  // Core Communication Methods
  // ==============================================================================

  private async call<T>(method: string, params: Record<string, any> = {}): Promise<T> {
    const request: JSONRPCRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: ++this.requestId,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const jsonResponse: JSONRPCResponse<T> = await response.json();

      if (jsonResponse.error) {
        throw new Error(`RPC Error ${jsonResponse.error.code}: ${jsonResponse.error.message}`);
      }

      return jsonResponse.result!;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`);
      }
      throw error;
    }
  }

  // ==============================================================================
  // Health & Metrics
  // ==============================================================================

  async health(): Promise<HealthStatus> {
    const response = await fetch(`${this.baseUrl}/health`);
    return response.json();
  }

  async metrics(): Promise<Metrics> {
    const response = await fetch(`${this.baseUrl}/metrics`);
    return response.json();
  }

  // ==============================================================================
  // Core E8 Lattice Methods
  // ==============================================================================

  /**
   * Canonicalize E8 vector to dominant Weyl chamber
   * Maps any E8 point to its canonical representative
   */
  async canonicalize(vector: E8Point): Promise<E8Point> {
    return this.call<E8Point>('canonicalize', { vector });
  }

  /**
   * Grant access from agent to resource using geometric RBAC
   */
  async grantAccess(agent: E8Point, resource: E8Point): Promise<AccessGrant> {
    return this.call<AccessGrant>('grant_access', { agent, resource });
  }

  /**
   * Evaluate Q* optimization for given vector and action
   * Supports both E8Point and semantic role names
   */
  async evaluateQ(vectorOrRole: E8Point | string, actionOrResource: E8Point | string): Promise<QStarResult> {
    const params: Record<string, any> = {};

    if (typeof vectorOrRole === 'string') {
      params.role = vectorOrRole;
    } else {
      params.vector = vectorOrRole;
    }

    if (typeof actionOrResource === 'string') {
      params.resource = actionOrResource;
    } else {
      params.action = actionOrResource;
    }

    return this.call<QStarResult>('evaluate_q', params);
  }

  /**
   * Resolve semantic name to E8 point and provenance path
   */
  async resolveName(name: string): Promise<SemanticResolution> {
    return this.call<SemanticResolution>('resolve_name', { name });
  }

  /**
   * Audit role by returning delegation reflection chain
   */
  async auditRole(role: string): Promise<RoleAudit> {
    return this.call<RoleAudit>('audit_role', { role });
  }

  /**
   * Register a semantic name for an E8 point
   */
  async registerSemantic(name: string, vector: E8Point): Promise<SemanticRegistration> {
    return this.call<SemanticRegistration>('register_semantic', { name, vector });
  }

  // ==============================================================================
  // F₄ Methods (24-cell, 60,000× speedup)
  // ==============================================================================

  /**
   * Project E8 point to F4 coordinates (4D observable projection)
   * This is the KEY operation for 60,000× speedup via dimensional descent
   */
  async projectToF4(e8Point: E8Point): Promise<F4Point> {
    return this.call<F4Point>('project_to_f4', { e8_point: e8Point });
  }

  /**
   * Compute F4 distance between two roles for intuitive RBAC
   */
  async f4Distance(role1: E8Point, role2: E8Point): Promise<F4Distance> {
    return this.call<F4Distance>('f4_distance', { role1, role2 });
  }

  /**
   * Return 24-cell visualization data for State Presentation Agent
   */
  async render24Cell(state: E8Point): Promise<Cell24Render> {
    return this.call<Cell24Render>('render_24cell', { state });
  }

  // ==============================================================================
  // E₇ Methods (56D fundamental representation)
  // ==============================================================================

  /**
   * Project E8 point to E7 56D fundamental representation
   * Models 3 generations + Higgs in particle physics analogy
   */
  async projectToE7_56(e8Point: E8Point): Promise<E7Vector56> {
    return this.call<E7Vector56>('project_to_e7_56', { e8_point: e8Point });
  }

  /**
   * Compute E7 distance representing generation gap
   */
  async e7GenerationDistance(role1: E8Point, role2: E8Point): Promise<E7GenerationDistance> {
    return this.call<E7GenerationDistance>('e7_generation_distance', { role1, role2 });
  }

  // ==============================================================================
  // G₂ Methods (Octonions, Non-associative)
  // ==============================================================================

  /**
   * Update Unknown-Known state using G₂-structured octonion multiplication
   * IMPORTANT: Non-associative! (a·b)·c ≠ a·(b·c)
   */
  async updateUKState(currentState: number[], neighborhoodState: number[]): Promise<UKStateUpdate> {
    return this.call<UKStateUpdate>('update_uk_state', {
      current_state: currentState,
      neighborhood_state: neighborhoodState,
    });
  }

  /**
   * Direct octonion multiplication (non-associative)
   */
  async octonionMultiply(a: number[], b: number[]): Promise<OctonionProduct> {
    return this.call<OctonionProduct>('octonion_multiply', { a, b });
  }

  // ==============================================================================
  // H₄ Methods (600-cell, Golden Ratio)
  // ==============================================================================

  /**
   * Infinite delegation drilldown using H₄ golden-ratio fractality
   */
  async zoomRole(rolePath: E8Point, depth: number = 0.5): Promise<H4ZoomResult> {
    return this.call<H4ZoomResult>('zoom_role', { role_path: rolePath, depth });
  }

  /**
   * Return 600-cell visualization data for meditative/ceremonial use
   */
  async render600Cell(state: E8Point): Promise<Cell600Render> {
    return this.call<Cell600Render>('render_600cell', { state });
  }

  // ==============================================================================
  // ZK-STARK Methods
  // ==============================================================================

  /**
   * ZK canonicalization with proof generation
   * f_max ≤ 0.00886 (guaranteed by exceptional Lie group structure)
   */
  async zkCanonicalize(vector: number[], fieldBits: number = 256): Promise<ZKCanonicalizationResult> {
    return this.call<ZKCanonicalizationResult>('zk.canonicalize', {
      vector,
      field_bits: fieldBits,
    });
  }

  /**
   * Verify ZK-STARK proof
   */
  async zkVerify(proof: any, input: number[], output: number[]): Promise<ZKVerificationResult> {
    return this.call<ZKVerificationResult>('zk.verify', { proof, input, output });
  }

  // ==============================================================================
  // Utility Methods
  // ==============================================================================

  /**
   * Create an E8 point from coordinates
   */
  static createE8Point(coords: number[]): E8Point {
    if (coords.length !== 8) {
      throw new Error(`E8 point must have 8 coordinates, got ${coords.length}`);
    }

    // Calculate squared norm
    const norm_sq = coords.reduce((sum, x) => sum + x * x, 0);

    return { coords, norm_sq };
  }

  /**
   * Check if server is reachable
   */
  async ping(): Promise<boolean> {
    try {
      const health = await this.health();
      return health.status === 'healthy';
    } catch {
      return false;
    }
  }
}
