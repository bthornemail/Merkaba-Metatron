# CLI Reference

Complete reference for the Merkaba-Metatron command-line interface.

## Installation

The CLI is available via npm scripts:

```bash
npm run cli <command> [options]
```

## Commands

### `health`

Check system health of all components.

```bash
npm run cli health
```

**Output**: Comprehensive health report showing status of all components.

**Exit Codes**:
- `0` - All components healthy
- `1` - Some components degraded or unavailable

### `demo`

Run interactive demonstration of all components.

```bash
npm run cli demo
```

**Output**: 6 comprehensive demonstrations showcasing all features.

### `transform`

Transform data through the complete pipeline.

```bash
npm run cli transform --from <dimension> --to <dimension> --data <coordinates>
```

**Options**:
- `--from` - Source dimension (0D-7D), default: `3D`
- `--to` - Target dimension (0D-7D), default: `4D`
- `--data` - Comma-separated coordinates, default: `1,2,3,0.5`

**Examples**:
```bash
# Transform 3D to 4D
npm run cli transform --from 3D --to 4D --data "1,2,3,0.5"

# Transform 2D to 5D
npm run cli transform --from 2D --to 5D --data "1,2"
```

**Output**: E8 point, n-sphere projection, and transformation details.

### `project`

Project E8 point to n-dimensional sphere.

```bash
npm run cli project --dim <dimension> --point <e8-coordinates>
```

**Options**:
- `--dim` - Target dimension (1-7), default: `4`
- `--point` - E8 coordinates (8 comma-separated values), default: `1,0,0,0,0,0,0,0`

**Examples**:
```bash
# Project to 4D sphere
npm run cli project --dim 4 --point "1,0,0,0,0,0,0,0"

# Project to 3D sphere
npm run cli project --dim 3 --point "1,1,1,1,0,0,0,0"
```

**Output**: N-sphere coordinates, radius, norm², and projection method.

### `decompose`

Decompose n-sphere point into Platonic solid.

```bash
npm run cli decompose --solid <solid> --level <levels> [--center <coords>] [--radius <radius>]
```

**Options**:
- `--solid` - Platonic solid type (`tetrahedron`, `cube`, `octahedron`, `dodecahedron`, `icosahedron`), default: `tetrahedron`
- `--level` - Fractal subdivision levels, default: `1`
- `--center` - Center coordinates (comma-separated), default: `1,0,0`
- `--radius` - Sphere radius, default: `1`

**Examples**:
```bash
# Decompose into tetrahedron
npm run cli decompose --solid tetrahedron --level 2

# Decompose into cube with custom center
npm run cli decompose --solid cube --level 1 --center "1,1,1" --radius 2
```

**Output**: Polytope type, total polytopes, vertices, edges, faces, and levels.

### `help`

Show help message.

```bash
npm run cli help
# or
npm run cli
```

**Output**: Command reference and usage examples.

## Examples

### Complete Workflow

```bash
# 1. Check system health
npm run cli health

# 2. Transform data
npm run cli transform --from 3D --to 4D --data "1,2,3,0.5"

# 3. Project to n-sphere
npm run cli project --dim 4 --point "1,0,0,0,0,0,0,0"

# 4. Decompose into polytope
npm run cli decompose --solid tetrahedron --level 2
```

### Batch Operations

```bash
# Transform multiple dimensions
for dim in 3D 4D 5D; do
  npm run cli transform --from 2D --to $dim --data "1,2"
done
```

## Error Handling

The CLI provides clear error messages:

```bash
# Invalid dimension
npm run cli transform --from 9D --to 4D
# Error: Invalid dimension: 9D

# Missing EOE server
npm run cli transform --from 3D --to 4D
# Error: EOE server not responding
# Suggestion: Start EOE server: cd ../epistemic-observability-engine && racket main.rkt 8080
```

## Debug Mode

Enable debug output:

```bash
DEBUG=1 npm run cli transform --from 3D --to 4D --data "1,2,3"
```

## Integration with Scripts

Use in shell scripts:

```bash
#!/bin/bash

# Check health before operations
if npm run cli health; then
  echo "System healthy, proceeding..."
  npm run cli transform --from 3D --to 4D --data "1,2,3,0.5"
else
  echo "System unhealthy, aborting"
  exit 1
fi
```

## See Also

- `USAGE-GUIDE.md` - Complete usage documentation
- `docs/TROUBLESHOOTING.md` - Troubleshooting guide
- `QUICK-START.md` - Quick start guide

