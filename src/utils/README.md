# Utility Functions

Utility modules for Merkaba-Metatron framework.

## Coordinate Helpers (`coordinate-helpers.ts`)

Functions for coordinate transformations and dimension inference.

### Dimension Inference

```typescript
import { inferDimension } from 'merkaba-metatron';

const dim = inferDimension({ x: 1, y: 2, z: 3 }); // '3D'
```

### Coordinate Conversion

```typescript
import { coordsToArray, arrayToCoords } from 'merkaba-metatron';

// Object to array
const arr = coordsToArray({ x: 1, y: 2, z: 3 }, '3D'); // [1, 2, 3]

// Array to object
const obj = arrayToCoords([1, 2, 3], '3D'); // { x: 1, y: 2, z: 3 }
```

### Geometric Operations

```typescript
import { computeNorm, normalize, distance, interpolate } from 'merkaba-metatron';

const norm = computeNorm([3, 4]); // 5
const unit = normalize([3, 4]); // [0.6, 0.8]
const dist = distance([0, 0], [3, 4]); // 5
const mid = interpolate([0, 0], [10, 10], 0.5); // [5, 5]
```

## Error Handling (`error-handling.ts`)

Standardized error types and handling.

### Error Types

- `MerkabaError` - Base error class
- `EOEServerError` - EOE server connection issues
- `EOETimeoutError` - EOE request timeout
- `DimensionMismatchError` - Dimension inconsistencies
- `InvalidCoordinateError` - Invalid coordinate values
- `TransformationError` - Transformation failures
- `PolytopeError` - Polytope decomposition errors

### Usage

```typescript
import { 
  EOEServerError, 
  isEOEServerError,
  formatError,
  retryWithBackoff 
} from 'merkaba-metatron';

try {
  const result = await eoeClient.canonicalize(point);
} catch (error) {
  if (isEOEServerError(error)) {
    console.error('EOE server error:', formatError(error));
  }
}

// Retry with exponential backoff
const result = await retryWithBackoff(
  () => eoeClient.canonicalize(point),
  3, // max retries
  1000 // initial delay (ms)
);
```

