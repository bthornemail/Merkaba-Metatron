/**
 * Error Handling Utilities
 * 
 * Standardized error types and handling for Merkaba-Metatron components
 */

/**
 * Base error class for Merkaba-Metatron
 */
export class MerkabaError extends Error {
  constructor(
    message: string,
    public code: string,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'MerkabaError';
    Object.setPrototypeOf(this, MerkabaError.prototype);
  }
}

/**
 * EOE server connection error
 */
export class EOEServerError extends MerkabaError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, 'EOE_SERVER_ERROR', context);
    this.name = 'EOEServerError';
    Object.setPrototypeOf(this, EOEServerError.prototype);
  }
}

/**
 * EOE timeout error
 */
export class EOETimeoutError extends MerkabaError {
  constructor(timeout: number, context?: Record<string, any>) {
    super(
      `EOE server request timed out after ${timeout}ms`,
      'EOE_TIMEOUT',
      { timeout, ...context }
    );
    this.name = 'EOETimeoutError';
    Object.setPrototypeOf(this, EOETimeoutError.prototype);
  }
}

/**
 * Dimension mismatch error
 */
export class DimensionMismatchError extends MerkabaError {
  constructor(
    expected: string,
    actual: string,
    context?: Record<string, any>
  ) {
    super(
      `Dimension mismatch: expected ${expected}, got ${actual}`,
      'DIMENSION_MISMATCH',
      { expected, actual, ...context }
    );
    this.name = 'DimensionMismatchError';
    Object.setPrototypeOf(this, DimensionMismatchError.prototype);
  }
}

/**
 * Invalid coordinate error
 */
export class InvalidCoordinateError extends MerkabaError {
  constructor(coords: any, context?: Record<string, any>) {
    super(
      `Invalid coordinates: ${JSON.stringify(coords)}`,
      'INVALID_COORDINATE',
      { coords, ...context }
    );
    this.name = 'InvalidCoordinateError';
    Object.setPrototypeOf(this, InvalidCoordinateError.prototype);
  }
}

/**
 * Transformation error
 */
export class TransformationError extends MerkabaError {
  constructor(
    operation: string,
    reason: string,
    context?: Record<string, any>
  ) {
    super(
      `Transformation failed: ${operation} - ${reason}`,
      'TRANSFORMATION_ERROR',
      { operation, reason, ...context }
    );
    this.name = 'TransformationError';
    Object.setPrototypeOf(this, TransformationError.prototype);
  }
}

/**
 * Polytope decomposition error
 */
export class PolytopeError extends MerkabaError {
  constructor(
    solid: string,
    reason: string,
    context?: Record<string, any>
  ) {
    super(
      `Polytope decomposition failed for ${solid}: ${reason}`,
      'POLYTOPE_ERROR',
      { solid, reason, ...context }
    );
    this.name = 'PolytopeError';
    Object.setPrototypeOf(this, PolytopeError.prototype);
  }
}

/**
 * Check if error is a Merkaba error
 */
export function isMerkabaError(error: any): error is MerkabaError {
  return error instanceof MerkabaError;
}

/**
 * Check if error is an EOE server error
 */
export function isEOEServerError(error: any): error is EOEServerError {
  return error instanceof EOEServerError || error instanceof EOETimeoutError;
}

/**
 * Format error for logging
 */
export function formatError(error: Error): string {
  if (isMerkabaError(error)) {
    return `[${error.code}] ${error.name}: ${error.message}${
      error.context ? `\nContext: ${JSON.stringify(error.context, null, 2)}` : ''
    }`;
  }
  return `${error.name}: ${error.message}`;
}

/**
 * Safe async wrapper with error handling
 */
export async function safeAsync<T>(
  fn: () => Promise<T>,
  errorHandler?: (error: Error) => T
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    if (errorHandler) {
      return errorHandler(error as Error);
    }
    console.error('Unhandled error:', formatError(error as Error));
    return null;
  }
}

/**
 * Retry with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
    }
  }
  
  throw lastError || new Error('Retry failed');
}

