/**
 * WebAuthn Identity and BIP32 Derivation
 * 
 * Cryptographic identity using WebAuthn with BIP32 path derivation
 * Maps to E8 lattice points for identity in the metaverse
 * Uses polynomial identity structure for verification (replaces Merkle trees)
 */

import { polynomialIdentityCommitment, verifyPolynomialCommitment, PolynomialIdentityNode } from '../core/polynomial-identity';

export interface Identity {
  credential: PublicKeyCredential;
  credentialId: string;
  bip32Path: string;
  e8Point: number[];
  publicKey: ArrayBuffer;
  polynomialRoot: string;  // Polynomial identity commitment root (required)
  polynomialNode: PolynomialIdentityNode;  // Full polynomial identity tree (required)
}

/**
 * Create WebAuthn credential
 */
export async function createIdentity(username: string): Promise<Identity> {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: {
        name: "The Logos Metaverse",
        id: window.location.hostname
      },
      user: {
        id: crypto.getRandomValues(new Uint8Array(16)),
        name: username,
        displayName: username
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },   // ES256
        { alg: -257, type: "public-key" }  // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "preferred"
      },
      timeout: 60000,
      attestation: "direct"
    }
  }) as PublicKeyCredential;

  if (!credential || !credential.response) {
    throw new Error('Failed to create credential');
  }

  const response = credential.response as AuthenticatorAttestationResponse;
  const credentialId = arrayBufferToHex(credential.rawId);
  
  // Derive BIP32 path from credential ID
  const bip32Path = deriveBIP32FromCredential(credentialId);
  
  // Map to E8 lattice point
  const e8Point = bip32ToE8(bip32Path);
  
  // Generate polynomial identity commitment from public key
  const publicKey = response.getPublicKey() || new ArrayBuffer(0);
  const publicKeyBytes = new Uint8Array(publicKey);
  const polynomialNode = polynomialIdentityCommitment(publicKeyBytes);
  const polynomialRoot = polynomialNode.commitment;

  return {
    credential,
    credentialId,
    bip32Path,
    e8Point,
    publicKey,
    polynomialRoot,
    polynomialNode
  };
}

/**
 * Authenticate with WebAuthn
 */
export async function authenticate(rpId?: string): Promise<PublicKeyCredential> {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      rpId: rpId || window.location.hostname,
      userVerification: "preferred",
      timeout: 60000
    }
  }) as PublicKeyCredential;

  if (!assertion) {
    throw new Error('Authentication failed');
  }

  return assertion;
}

/**
 * Derive BIP32 path from credential ID
 * Format: m / purpose' / coin_type' / account' / change / address_index
 */
export function deriveBIP32FromCredential(credentialId: string): string {
  // Use credential ID as seed for deterministic derivation
  const hash = sha256(credentialId);
  const hashHex = arrayBufferToHex(hash);
  
  // Extract indices from hash
  const purpose = parseInt(hashHex.slice(0, 2), 16) % 2147483648; // Hardened
  const coinType = parseInt(hashHex.slice(2, 4), 16) % 2147483648; // Hardened
  const account = parseInt(hashHex.slice(4, 6), 16) % 2147483648; // Hardened
  const change = parseInt(hashHex.slice(6, 8), 16) % 2;
  const addressIndex = parseInt(hashHex.slice(8, 12), 16) % 2147483648;
  
  return `m/${purpose}'/${coinType}'/${account}'/${change}/${addressIndex}`;
}

/**
 * Map BIP32 path to E8 lattice point
 * E8 lattice has 240 root vectors in 8D space
 */
export function bip32ToE8(bip32Path: string): number[] {
  // Parse BIP32 path
  const parts = bip32Path.split('/').slice(1); // Remove 'm'
  const indices = parts.map(p => {
    const num = parseInt(p.replace("'", ""), 10);
    return isNaN(num) ? 0 : num;
  });
  
  // Use path indices to generate 8D point
  // E8 lattice coordinates are half-integer combinations
  const e8Point: number[] = [0, 0, 0, 0, 0, 0, 0, 0];
  
  for (let i = 0; i < 8; i++) {
    const idx = indices[i % indices.length];
    // Map to E8 lattice coordinates (half-integers)
    e8Point[i] = (idx % 2 === 0 ? idx : idx - 1) / 2;
  }
  
  // Normalize to unit sphere in 8D
  const norm = Math.sqrt(e8Point.reduce((sum, x) => sum + x * x, 0));
  if (norm > 0) {
    return e8Point.map(x => x / norm);
  }
  
  return e8Point;
}

/**
 * Verify identity commitment using polynomial identity structure
 * 
 * MIGRATION: This replaces Merkle tree verification with polynomial identity.
 * All identities must have polynomial commitments - legacy Merkle proofs are no longer accepted.
 */
export function verifyIdentityCommitment(
  identity: Identity,
  publicKey?: ArrayBuffer
): boolean {
  // Require polynomial commitment (migration: no longer optional)
  if (!identity.polynomialRoot || !identity.polynomialNode) {
    console.warn('Identity missing polynomial commitment - rejecting (Merkle trees no longer supported)');
    return false;
  }
  
  try {
    const keyToVerify = publicKey || identity.publicKey;
    const keyBytes = new Uint8Array(keyToVerify);
    
    // Verify using polynomial identity commitment
    return verifyPolynomialCommitment(
      identity.polynomialNode,
      keyBytes
    );
  } catch (error) {
    console.error('Identity commitment verification failed:', error);
    return false;
  }
}

  /**
   * Get identity from stored credential
   * 
   * MIGRATION: Automatically migrates legacy identities without polynomial commitments.
   * If stored identity lacks polynomial commitment, it will be regenerated.
   */
export async function getStoredIdentity(): Promise<Identity | null> {
  const stored = localStorage.getItem('logos-identity');
  if (!stored) {
    return null;
  }
  
  try {
    const data = JSON.parse(stored);
    const publicKey = hexToArrayBuffer(data.publicKeyHex);
    
    // Reconstruct polynomial identity commitment
    const publicKeyBytes = new Uint8Array(publicKey);
    const polynomialNode = polynomialIdentityCommitment(publicKeyBytes);
    
    // Migration: If stored identity lacks polynomial commitment, regenerate it
    const polynomialRoot = data.polynomialRoot || polynomialNode.commitment;
    if (!data.polynomialRoot) {
      console.log('Migrating legacy identity to polynomial identity structure');
      // Update stored identity with polynomial commitment
      localStorage.setItem('logos-identity', JSON.stringify({
        ...data,
        polynomialRoot
      }));
    }
    
    // Reconstruct identity (credential would need to be re-fetched)
    return {
      credential: null as any, // Would need to be re-fetched
      credentialId: data.credentialId,
      bip32Path: data.bip32Path,
      e8Point: data.e8Point,
      publicKey,
      polynomialRoot,
      polynomialNode
    };
  } catch (error) {
    console.error('Error loading stored identity:', error);
    return null;
  }
}

/**
 * Store identity locally
 */
export function storeIdentity(identity: Identity): void {
  const publicKeyHex = arrayBufferToHex(identity.publicKey);
  localStorage.setItem('logos-identity', JSON.stringify({
    credentialId: identity.credentialId,
    bip32Path: identity.bip32Path,
    e8Point: identity.e8Point,
    publicKeyHex,
    polynomialRoot: identity.polynomialRoot
  }));
}

// Helper functions
function arrayBufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToArrayBuffer(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes.buffer;
}

async function sha256(data: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
  return hashBuffer;
}


