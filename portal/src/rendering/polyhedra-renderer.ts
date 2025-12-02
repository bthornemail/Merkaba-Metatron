/**
 * Polyhedra Renderer
 * 
 * Generates geometry for all 21 vertex-transitive polyhedra
 * and maps them to Fano colors
 */

import * as THREE from 'three';
import { getPolyhedronData, PolyhedronData } from '../core/polyhedra-data';
import { polyhedronDataToGeometry } from '../core/geometric-operations';

export type PolyhedronName =
  | 'tetrahedron'
  | 'cube'
  | 'octahedron'
  | 'dodecahedron'
  | 'icosahedron'
  | 'truncated-tetrahedron'
  | 'cuboctahedron'
  | 'truncated-cube'
  | 'truncated-octahedron'
  | 'rhombicuboctahedron'
  | 'truncated-cuboctahedron'
  | 'icosidodecahedron'
  | 'truncated-dodecahedron'
  | 'truncated-icosahedron'
  | 'rhombicosidodecahedron'
  | 'truncated-icosidodecahedron'
  | 'snub-cube'
  | 'snub-dodecahedron'
  | 'point';

export const ALL_POLYHEDRA: PolyhedronName[] = [
  'tetrahedron',
  'cube',
  'octahedron',
  'dodecahedron',
  'icosahedron',
  'truncated-tetrahedron',
  'cuboctahedron',
  'truncated-cube',
  'truncated-octahedron',
  'rhombicuboctahedron',
  'truncated-cuboctahedron',
  'icosidodecahedron',
  'truncated-dodecahedron',
  'truncated-icosahedron',
  'rhombicosidodecahedron',
  'truncated-icosidodecahedron',
  'snub-cube',
  'snub-dodecahedron',
];

/**
 * Fano colors (7 colors for Fano points, plus identity)
 * Using a color palette inspired by the Fano plane
 */
const FANO_COLORS = [
  0xffffff,  // e0 (identity/real) - white
  0xff6b6b,  // e1 - red
  0x4ecdc4,  // e2 - cyan
  0x45b7d1,  // e3 - blue
  0xf9ca24,  // e4 - yellow
  0x6c5ce7,  // e5 - purple
  0xa29bfe,  // e6 - light purple
  0xfd79a8,  // e7 - pink
];

/**
 * Get Fano color for polyhedron index
 */
export function getFanoColor(index: number): number {
  // Map 21 solids to 8 Fano colors (cycling)
  return FANO_COLORS[(index % 8)];
}

/**
 * Create geometry for a polyhedron
 * Uses accurate vertex data when available, falls back to Three.js built-ins
 */
export function createPolyhedronGeometry(name: PolyhedronName): THREE.BufferGeometry {
  // Try to use accurate polyhedra data first
  const data = getPolyhedronData(name);
  if (data) {
    try {
      return polyhedronDataToGeometry(data);
    } catch (error) {
      console.warn(`Failed to create geometry from data for ${name}, using fallback:`, error);
    }
  }
  
  // Fallback to Three.js built-in geometries
  switch (name) {
    case 'tetrahedron':
      return new THREE.TetrahedronGeometry(1, 0);
    case 'cube':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'octahedron':
      return new THREE.OctahedronGeometry(1, 0);
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(1, 0);
    case 'icosahedron':
      return new THREE.IcosahedronGeometry(1, 0);
    case 'truncated-tetrahedron':
      return new THREE.TetrahedronGeometry(1, 1);
    case 'cuboctahedron':
      return new THREE.OctahedronGeometry(1, 0);
    case 'truncated-cube':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'truncated-octahedron':
      return new THREE.OctahedronGeometry(1, 1);
    case 'rhombicuboctahedron':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'truncated-cuboctahedron':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'icosidodecahedron':
      return new THREE.IcosahedronGeometry(1, 0);
    case 'truncated-dodecahedron':
      return new THREE.DodecahedronGeometry(1, 1);
    case 'truncated-icosahedron':
      return new THREE.IcosahedronGeometry(1, 1);
    case 'rhombicosidodecahedron':
      return new THREE.DodecahedronGeometry(1, 0);
    case 'truncated-icosidodecahedron':
      return new THREE.DodecahedronGeometry(1, 1);
    case 'snub-cube':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'snub-dodecahedron':
      return new THREE.DodecahedronGeometry(1, 0);
    case 'point':
      return new THREE.SphereGeometry(0.1, 8, 8);
    default:
      return new THREE.SphereGeometry(0.5, 8, 8);
  }
}

/**
 * Create mesh for a polyhedron
 */
export function createPolyhedronMesh(
  name: PolyhedronName,
  color: number,
  position?: { x: number; y: number; z: number }
): THREE.Mesh {
  const geometry = createPolyhedronGeometry(name);
  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.8,
    roughness: 0.2,
    wireframe: false
  });
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  
  if (position) {
    mesh.position.set(position.x, position.y, position.z);
  }
  
  return mesh;
}

/**
 * Create all 21 polyhedra in circular layout
 */
export function createAllPolyhedra(scene: THREE.Scene): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  const radius = 10;
  const count = ALL_POLYHEDRA.length;
  
  ALL_POLYHEDRA.forEach((name, index) => {
    const angle = (index / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = 0;
    
    const color = getFanoColor(index);
    const mesh = createPolyhedronMesh(name, color, { x, y, z });
    
    // Add rotation animation
    mesh.userData.rotationSpeed = 0.01;
    mesh.userData.originalName = name;
    
    scene.add(mesh);
    meshes.push(mesh);
  });
  
  return meshes;
}

/**
 * Update polyhedra animations
 */
export function updatePolyhedra(meshes: THREE.Mesh[], time: number): void {
  meshes.forEach((mesh, index) => {
    mesh.rotation.y += mesh.userData.rotationSpeed || 0.01;
    mesh.rotation.x = Math.sin(time * 0.001 + index) * 0.1;
  });
}

/**
 * Highlight a specific polyhedron
 */
export function highlightPolyhedron(meshes: THREE.Mesh[], name: PolyhedronName): void {
  meshes.forEach(mesh => {
    const material = mesh.material as THREE.MeshStandardMaterial;
    if (mesh.userData.originalName === name) {
      material.emissive.setHex(0x444444);
      mesh.scale.set(1.2, 1.2, 1.2);
    } else {
      material.emissive.setHex(0x000000);
      mesh.scale.set(1, 1, 1);
    }
  });
}

