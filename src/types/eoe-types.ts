/**
 * Type Definitions for Epistemic Observability Engine (EOE) Integration
 * Mirrors the data structures from EOE's Racket implementation
 */

// ==============================================================================
// Core E8 Lattice Types
// ==============================================================================

export interface E8Point {
  coords: number[];  // 8-dimensional coordinates
  norm_sq?: number;   // Squared norm (optional, can be computed)
}

export interface E8SimpleRoot {
  coords: number[];
  length_sq: number;
}

// ==============================================================================
// F4 Projection Types (24-cell)
// ==============================================================================

export interface F4Point {
  f4_coords: number[];  // 4-dimensional coordinates
  norm_sq: number;
}

export interface F4Distance {
  distance: number;
  role1: number[];
  role2: number[];
}

export interface Cell24Render {
  vertices: number[][];
  f4_projection: number[];
  edges: number;
  faces: number;
}

// ==============================================================================
// E7 Projection Types (56D representation)
// ==============================================================================

export interface E7Vector56 {
  e7_56_coords: number[];  // 56-dimensional fundamental representation
  dimension: 56;
}

export interface E7GenerationDistance {
  generation_distance: number;
  role1: number[];
  role2: number[];
}

// ==============================================================================
// G2 Octonion Types (Non-associative)
// ==============================================================================

export interface Octonion {
  components: number[];  // 8 components (scalar + 7 imaginary units)
}

export interface UKStateUpdate {
  updated_state: number[];
  non_associative: true;
}

export interface OctonionProduct {
  result: number[];
  non_associative: true;
}

// ==============================================================================
// H4 Types (600-cell, Golden Ratio)
// ==============================================================================

export interface H4ZoomResult {
  zoomed_coords: number[];
  depth: number;
  '600_cell_vertex_count': number;
}

export interface Cell600Render {
  vertices: number[][];
  vertex_count: 120;
  edges: 720;
  faces: 1200;
  cells: 600;
  golden_ratio: number;
}

// ==============================================================================
// Q* Optimization Types
// ==============================================================================

export interface QStarResult {
  value: number;          // Q* optimal value
  action_plan: string[];  // Recommended action sequence
}

// ==============================================================================
// Semantic Name Resolution Types
// ==============================================================================

export interface SemanticResolution {
  name: string;
  point: number[];  // E8 coordinates
  path: Array<{
    coords: number[];
    length_sq: number;
  }>;
}

export interface SemanticRegistration {
  name: string;
  point: number[];
  registered: boolean;
}

// ==============================================================================
// Role Audit Types
// ==============================================================================

export interface RoleAudit {
  role: string;
  delegation_path: Array<{
    coords: number[];
    length_sq: number;
  }>;
  depth: number;
}

// ==============================================================================
// ZK-STARK Types
// ==============================================================================

export interface ZKProof {
  trace_length: number;
  f_max: number;         // Maximum fractional error (≤ 0.00886)
  field: string;         // Prime field for STARK
  commitments: string[]; // Merkle commitments
}

export interface ZKCanonicalizationResult {
  canonical: number[];  // Canonical E8 or F4 coordinates
  proof: ZKProof;
  f_max: number;
}

export interface ZKVerificationResult {
  valid: boolean;
  f_max_bound: number;
}

// ==============================================================================
// JSON-RPC 2.0 Protocol Types
// ==============================================================================

export interface JSONRPCRequest {
  jsonrpc: '2.0';
  method: string;
  params: Record<string, any>;
  id: number | string;
}

export interface JSONRPCResponse<T = any> {
  jsonrpc: '2.0';
  result?: T;
  error?: {
    code: number;
    message: string;
  };
  id: number | string;
}

// ==============================================================================
// Access Control Types
// ==============================================================================

export interface AccessGrant {
  granted: boolean;
  agent_path?: number[];
  role_cid?: string;
  expiry?: number;
}

// ==============================================================================
// Health & Metrics Types
// ==============================================================================

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  request_count: number;
}

export interface Metrics {
  request_count: number;
  metrics: Record<string, any>;
}
