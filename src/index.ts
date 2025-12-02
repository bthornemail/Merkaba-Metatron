/**
 * Merkaba-Metatron
 * TypeScript Client for Epistemic Observability Engine
 *
 * Provides:
 * - EOE JSON-RPC client for exceptional Lie group operations
 * - BQF transformation pipeline for dimensional progression
 * - Type-safe integration with Racket backend
 */

// Client
export { EOEClient, EOEClientConfig } from './client/eoe-client';
export {
  H1CohomologyClient,
  Binding,
  BindingAlgebra,
  ScopeTopology,
  CechComplex,
  ChainComplex,
  CohomologyResult,
  CyclomaticComplexity,
  ValidationResult
} from './client/h1-cohomology-client';

// MCH Framework
export {
  MCHFrameworkClient
} from './client/mch-framework-client';
export {
  MerkabaPrimitive,
  HopfFibrationType,
  MCHResult,
  MCHOptions,
  BettiNumbers,
  BettiChange,
  HopfLayerResult,
  OctonionicClosure,
  ChiralTransformation,
  getMerkabaPrimitiveMetadata,
  getPrimitivesForLayer,
  MERKABA_PRIMITIVES
} from './types/mch-types';
export {
  applyHopfLiftToComplex,
  mapHopfToHomology,
  getHopfFibrationTypeForLayer,
  computeChiralTransformation,
  applyMerkabaPrimitive
} from './integration/mch-hopf-integration';

// MCH Utilities
export {
  formatBettiNumbers,
  totalBettiNumbers,
  hasOctonionicClosure,
  getImprovementRatio,
  getPrimitivesAtLayer,
  getBettiAtLayer,
  getBettiChangeBetweenLayers,
  getMCHSummary,
  formatMCHResult,
  validateMCHResult,
  compareMCHResults,
  getPrimitiveStatistics
} from './utils/mch-helpers';

// Transformers
export {
  BQFTransformer,
  Dimension,
  BQFSignature,
  BQFForm,
  DataInstance,
  TransformedData
} from './transformers/bqf-transformer';

// Projectors
export {
  NSphereProjector,
  NSpherePoint,
  ProjectionResult,
  EmbeddingResult
} from './projectors/nsphere-projector';

export {
  PolytopeDecomposer,
  PlatonicSolid,
  Polytope,
  PolytopeVertex,
  PolytopeFace,
  PolytopeEdge,
  DecompositionResult
} from './projectors/polytope-decomposer';

// Integration
export {
  MetaverseEngine,
  MetaverseEngineConfig,
  MetaverseState,
  TransformationPipeline
} from './integration/metaverse-engine';

// Demo
export { MetaverseDemo } from './demo/metaverse-demo';

// Validation
export {
  SystemHealthChecker,
  SystemHealth,
  HealthCheckResult
} from './validation/system-health';

// Types
export {
  E8Point,
  E8SimpleRoot,
  F4Point,
  F4Distance,
  Cell24Render,
  E7Vector56,
  E7GenerationDistance,
  Octonion,
  UKStateUpdate,
  OctonionProduct,
  H4ZoomResult,
  Cell600Render,
  QStarResult,
  SemanticResolution,
  SemanticRegistration,
  RoleAudit,
  ZKProof,
  ZKCanonicalizationResult,
  ZKVerificationResult,
  JSONRPCRequest,
  JSONRPCResponse,
  AccessGrant,
  HealthStatus,
  Metrics
} from './types/eoe-types';

// Utilities
export {
  inferDimension,
  coordsToArray,
  arrayToCoords,
  computeNorm,
  normalize,
  padToDimension,
  e8ToArray,
  e8ToCoords,
  nSphereToCoords,
  distance,
  interpolate,
  validateDimension,
  dimensionToNumber,
  numberToDimension
} from './utils/coordinate-helpers';

export {
  MerkabaError,
  EOEServerError,
  EOETimeoutError,
  DimensionMismatchError,
  InvalidCoordinateError,
  TransformationError,
  PolytopeError,
  isMerkabaError,
  isEOEServerError,
  formatError,
  safeAsync,
  retryWithBackoff
} from './utils/error-handling';
