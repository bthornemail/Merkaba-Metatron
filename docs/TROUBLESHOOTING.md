# Troubleshooting Guide

Common issues and solutions for Merkaba-Metatron.

## Quick Diagnostics

```bash
# Check system health
npm run health

# Check EOE server
curl http://localhost:8080/health

# Check TypeScript compilation
npm run build
```

## Common Issues

### 1. EOE Server Not Running

**Symptoms**:
- `EOE server not responding` error
- Timeout errors
- Connection refused

**Solution**:
```bash
# Start EOE server
cd ../epistemic-observability-engine
racket main.rkt 8080
```

**Verify**:
```bash
curl http://localhost:8080/health
```

### 2. TypeScript Build Errors

**Symptoms**:
- Compilation errors
- Type errors
- Module not found

**Solution**:
```bash
# Clean and rebuild
npm run clean  # if available
rm -rf dist node_modules
npm install
npm run build
```

### 3. Dimension Mismatch Errors

**Symptoms**:
- `DimensionMismatchError`
- Invalid coordinate errors

**Solution**:
```typescript
import { validateDimension, inferDimension } from 'merkaba-metatron';

// Check dimension
const dim = inferDimension(coords);
const isValid = validateDimension(coords, '3D');

// Fix coordinates
import { padToDimension } from 'merkaba-metatron';
const padded = padToDimension(coords, 8); // Pad to 8D
```

### 4. Polytope Decomposition Fails

**Symptoms**:
- `PolytopeError`
- Invalid solid type

**Solution**:
```typescript
// Valid solid types
const validSolids: PlatonicSolid[] = [
  'tetrahedron',
  'cube',
  'octahedron',
  'dodecahedron',
  'icosahedron'
];

// Check before decomposition
if (!validSolids.includes(solid)) {
  throw new Error(`Invalid solid: ${solid}`);
}
```

### 5. Performance Issues

**Symptoms**:
- Slow transformations
- High latency
- Timeout errors

**Solutions**:

**Use F4 for visualization** (60,000× speedup):
```typescript
// Instead of E8 operations
const f4Point = await eoeClient.projectToF4(e8Point);
```

**Cache E8 canonicalizations**:
```typescript
const cache = new Map<string, E8Point>();

async function getCanonical(point: E8Point): Promise<E8Point> {
  const key = point.coords.join(',');
  if (cache.has(key)) {
    return cache.get(key)!;
  }
  const canonical = await eoeClient.canonicalize(point);
  cache.set(key, canonical);
  return canonical;
}
```

**Limit fractal levels**:
```typescript
// Use lower levels for better performance
const result = await decomposer.decomposePlatonicSolid(
  solid,
  point,
  radius,
  2, // Limit to 2 levels instead of 3+
  'midpoint'
);
```

### 6. Portal Integration Issues

**Symptoms**:
- Portal can't connect to Metaverse Engine
- State not updating
- Visualization not working

**Solution**:
```typescript
// Check integration initialization
import { initializeMetaverseIntegration } from './integration/metaverse-integration';

// Make sure to initialize after portal setup
const integration = await initializeMetaverseIntegration(peer, identity);

// Check if available globally
if (typeof window !== 'undefined' && (window as any).metaverseIntegration) {
  // Integration is available
}
```

### 7. JSON-RPC Errors

**Symptoms**:
- `RPC Error` messages
- Request timeout
- Invalid response

**Solutions**:

**Check server health**:
```typescript
const isHealthy = await eoeClient.ping();
if (!isHealthy) {
  console.error('EOE server not available');
}
```

**Use retry with backoff**:
```typescript
import { retryWithBackoff } from 'merkaba-metatron';

const result = await retryWithBackoff(
  () => eoeClient.canonicalize(point),
  3, // max retries
  1000 // initial delay (ms)
);
```

**Increase timeout**:
```typescript
const eoe = new EOEClient({
  host: 'localhost',
  port: 8080,
  timeout: 60000 // 60 seconds
});
```

### 8. Coordinate Conversion Errors

**Symptoms**:
- Invalid coordinate format
- Dimension inference fails

**Solution**:
```typescript
import { coordsToArray, arrayToCoords, inferDimension } from 'merkaba-metatron';

// Convert object to array
const arr = coordsToArray({ x: 1, y: 2, z: 3 }, '3D');

// Convert array to object
const obj = arrayToCoords([1, 2, 3], '3D');

// Infer dimension
const dim = inferDimension({ x: 1, y: 2, z: 3 }); // '3D'
```

## Debug Mode

Enable debug logging:

```bash
DEBUG=1 npm run demo
```

Or in code:

```typescript
process.env.DEBUG = '1';
```

## Health Check

Run comprehensive health check:

```bash
npm run health
```

This checks:
- EOE server connectivity
- Metaverse Engine status
- BQF Transformer
- N-Sphere Projector
- Polytope Decomposer
- Utility Functions
- H¹ Client (may be unavailable)

## Getting Help

1. **Check Documentation**:
   - `USAGE-GUIDE.md` - Complete usage guide
   - `docs/INTEGRATION-GUIDE.md` - Integration patterns
   - `QUICK-START.md` - Quick start guide

2. **Run Health Check**:
   ```bash
   npm run health
   ```

3. **Check Logs**:
   - Browser console (for portal)
   - Terminal output (for CLI)
   - EOE server logs

4. **Verify Setup**:
   - EOE server running on `localhost:8080`
   - Node.js 18+ installed
   - Dependencies installed (`npm install`)

## Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| `EOE_SERVER_ERROR` | EOE server connection failed | Start EOE server |
| `EOE_TIMEOUT` | Request timeout | Increase timeout or check server |
| `DIMENSION_MISMATCH` | Dimension inconsistency | Validate dimensions |
| `INVALID_COORDINATE` | Invalid coordinate values | Check coordinate format |
| `TRANSFORMATION_ERROR` | Transformation failed | Check input data |
| `POLYTOPE_ERROR` | Polytope decomposition failed | Check solid type and parameters |

## Performance Tips

1. **Use F4 for visualization** (60,000× speedup)
2. **Cache E8 canonicalizations**
3. **Limit fractal levels** (2-3 levels max)
4. **Batch operations** when possible
5. **Use appropriate dimensions** (don't over-dimension)

## Still Having Issues?

1. Check `PROJECT-STATUS.md` for known issues
2. Review `CHANGELOG.md` for recent changes
3. Check EOE server logs
4. Verify all dependencies are installed
5. Run health check: `npm run health`

