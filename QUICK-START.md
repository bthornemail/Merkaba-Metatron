# Quick Start Guide

Get started with Merkaba-Metatron in 5 minutes.

## Prerequisites

- Node.js 18+
- Racket 8.x (for EOE server)
- Modern browser

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Start EOE Server

```bash
# Terminal 1: Start EOE JSON-RPC server
cd ../epistemic-observability-engine
racket main.rkt 8080
```

Keep this terminal running.

## Step 3: Build the Library

```bash
# Terminal 2: Build TypeScript
npm run build
```

## Step 4: Run Demo

```bash
# Run interactive demo (recommended)
npm run demo

# Or run examples
npm run test:examples
```

Or use in your code:

```typescript
import { MetaverseEngine } from 'merkaba-metatron';

const engine = new MetaverseEngine({
  eoe: { host: 'localhost', port: 8080 }
});

const result = await engine.transformPipeline({
  id: 'test',
  data: { x: 1, y: 2, z: 3, t: 0.5 },
  metadata: { dimension: '3D', signature: 'lorentz' }
}, '4D', true);

console.log('E8:', result.e8Embedding);
console.log('N-Sphere:', result.nSphereProjection?.target);
console.log('Polytopes:', result.polytopeDecomposition?.totalPolytopes);
```

## Step 5: Run Portal (Optional)

```bash
# Terminal 3: Start portal
npm run dev:portal
```

Open browser to `http://localhost:3000`

## Verify Installation

```bash
# Run health check (recommended)
npm run health

# Or use CLI
npm run cli health

# Run tests
npm test

# Check EOE connection
curl http://localhost:8080/health
```

## Next Steps

- Read `USAGE-GUIDE.md` for detailed usage
- See `src/examples/` for complete examples
- Check `PROGRESS.md` for implementation status

## Troubleshooting

**EOE server not running?**
```bash
cd ../epistemic-observability-engine
racket main.rkt 8080
```

**Build errors?**
```bash
npm run clean
npm run build
```

**Tests failing?**
- Make sure EOE server is running on `localhost:8080`
- Tests will skip if server is unavailable (warnings only)

---

**See Also**: `USAGE-GUIDE.md` for complete documentation

