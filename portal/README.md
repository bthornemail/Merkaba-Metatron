# The Logos Metaverse Portal

W3C-compliant web portal for The Logos computational substrate.

## Overview

This portal provides access to the Logos metaverse through:
- **WebGL/WebGPU** for 3D rendering (21 polyhedra, Hopf fibrations)
- **WebAssembly** for R5RS Scheme execution (Logos substrate)
- **Web Components** for modular UI
- **Service Workers** for offline-first operation

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Modern browser with WebGL2 support

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev:portal
```

This will start a Vite dev server at http://localhost:3000

### Build

```bash
npm run build:portal
```

## Architecture

### Core Components

- `fano-plane.ts` - Fano plane multiplication table
- `octonions.ts` - Octonion algebra operations
- `hopf-fibrations.ts` - Dimensional projection functions
- `quantum.ts` - Quantum ket operations
- `universal-constants.ts` - Physical constants as measurement basis
- `waveform-transformer.ts` - Signal format transformations
- `wordnet-mapper.ts` - Natural language to Fano point mapping
- `logos-bindings.ts` - WASM/TypeScript interface

### Rendering

- `scene-manager.ts` - Three.js scene setup
- `polyhedra-renderer.ts` - 21 polyhedra geometry generation

### Components

- `logos-viewer.ts` - Main 3D viewer Web Component
- `nl-interface.ts` - Natural language input component

## Usage

1. Open the portal in a browser
2. Type natural language commands in the input field
3. Watch the 3D scene update based on Logos responses

### Example Commands

- "Create a cube"
- "Create a golden snubbed dodecahedron"
- "What regime am I in?"

## Known Limitations

- WASM compilation requires Scheme→WASM compiler (Hoot, Guile-WASM, etc.)
- Currently uses TypeScript fallback implementation
- WordNet mapping is simplified (hash table, not full database)
- Some polyhedra use approximate geometries

## Future Enhancements

- WebRTC federation for multi-agent consensus
- WebAuthn cryptographic identity
- WebXR VR/AR support
- Full WordNet integration
- Audio synthesis output



