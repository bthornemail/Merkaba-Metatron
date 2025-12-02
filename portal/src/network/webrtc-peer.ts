/**
 * WebRTC Multi-Agent Federation
 * 
 * Peer-to-peer networking with Fano plane-based consensus
 * Uses polynomial identity structure for state verification (replaces Merkle trees)
 */

import { fanoMultiply, FanoPoint } from '../core/fano-plane';
import { 
  Octonion, 
  octonionMultiply, 
  normalizeOctonion,
  zeroOctonion,
  addOctonions,
  scaleOctonion,
  octonionDistance,
  octonionToArray
} from '../core/octonions';
import { 
  polynomialIdentityCommitment, 
  verifyPolynomialCommitment,
  PolynomialIdentityNode 
} from '../core/polynomial-identity';

export interface PeerState {
  peerId: string;
  currentPolyhedron: string;
  fanoPoint: FanoPoint;
  octonion: Octonion;
  timestamp: number;
  polynomialCommitment: string;  // Polynomial identity commitment for state verification (required)
  polynomialNode: PolynomialIdentityNode;  // Full polynomial identity tree (required)
}

export interface SignalingMessage {
  type: 'offer' | 'answer' | 'ice' | 'peer-list' | 'join' | 'state';
  from?: string;
  to?: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  peers?: string[];
  state?: PeerState;
}

export class MetaversePeer {
  private peerId: string;
  private connections: Map<string, RTCPeerConnection> = new Map();
  private dataChannels: Map<string, RTCDataChannel> = new Map();
  private localState: PeerState;
  private signaling: WebSocket | null = null;
  private onStateUpdate?: (state: PeerState) => void;
  private remoteStates: Map<string, PeerState> = new Map();
  private consensusInterval?: number;

  constructor(peerId: string) {
    this.peerId = peerId;
    const initialState = {
      peerId,
      currentPolyhedron: 'point',
      fanoPoint: 'e0' as FanoPoint,
      octonion: { a0: 1, a1: 0, a2: 0, a3: 0, a4: 0, a5: 0, a6: 0, a7: 0 },
      timestamp: Date.now()
    };
    
    // Generate initial polynomial commitment
    const { commitment, node } = this.generateStateCommitment(initialState);
    this.localState = {
      ...initialState,
      polynomialCommitment: commitment,
      polynomialNode: node
    };
  }

  /**
   * Connect to signaling server
   */
  async connectToSignaling(signalingUrl: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.signaling = new WebSocket(signalingUrl);
        
        this.signaling.onopen = () => {
          console.log('Connected to signaling server');
          // Join network
          this.signaling!.send(JSON.stringify({
            type: 'join',
            peerId: this.peerId
          }));
          resolve();
        };
        
        this.signaling.onmessage = (event) => {
          const message: SignalingMessage = JSON.parse(event.data);
          this.handleSignalingMessage(message);
        };
        
        this.signaling.onerror = (error) => {
          console.error('Signaling error:', error);
          reject(error);
        };
        
        this.signaling.onclose = () => {
          console.log('Disconnected from signaling server');
          // Attempt reconnection
          setTimeout(() => this.connectToSignaling(signalingUrl), 3000);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Handle signaling messages
   */
  private handleSignalingMessage(message: SignalingMessage): void {
    switch (message.type) {
      case 'peer-list':
        if (message.peers) {
          for (const peerId of message.peers) {
            if (peerId !== this.peerId && !this.connections.has(peerId)) {
              this.connectToPeer(peerId);
            }
          }
        }
        break;
        
      case 'offer':
        if (message.from && message.sdp) {
          this.handleOffer(message.from, message.sdp);
        }
        break;
        
      case 'answer':
        if (message.from && message.sdp) {
          this.handleAnswer(message.from, message.sdp);
        }
        break;
        
      case 'ice':
        if (message.from && message.candidate) {
          this.handleIceCandidate(message.from, message.candidate);
        }
        break;
        
      case 'state':
        if (message.state) {
          this.handleRemoteState(message.state);
        }
        break;
    }
  }

  /**
   * Connect to a peer
   */
  async connectToPeer(remotePeerId: string): Promise<void> {
    if (this.connections.has(remotePeerId)) {
      return; // Already connected
    }

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // Create data channel
    const dc = pc.createDataChannel('logos-state', {
      ordered: true
    });

    this.setupDataChannel(dc, remotePeerId);

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && this.signaling) {
        this.signaling.send(JSON.stringify({
          type: 'ice',
          from: this.peerId,
          to: remotePeerId,
          candidate: event.candidate.toJSON()
        }));
      }
    };

    // Handle connection state
    pc.onconnectionstatechange = () => {
      console.log(`Connection to ${remotePeerId}: ${pc.connectionState}`);
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.connections.delete(remotePeerId);
        this.dataChannels.delete(remotePeerId);
      }
    };

    // Create offer
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      
      if (this.signaling) {
        this.signaling.send(JSON.stringify({
          type: 'offer',
          from: this.peerId,
          to: remotePeerId,
          sdp: offer
        }));
      }
    } catch (error) {
      console.error('Error creating offer:', error);
    }

    this.connections.set(remotePeerId, pc);
  }

  /**
   * Handle incoming offer
   */
  private async handleOffer(from: string, sdp: RTCSessionDescriptionInit): Promise<void> {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    });

    // Handle data channel
    pc.ondatachannel = (event) => {
      this.setupDataChannel(event.channel, from);
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && this.signaling) {
        this.signaling.send(JSON.stringify({
          type: 'ice',
          from: this.peerId,
          to: from,
          candidate: event.candidate.toJSON()
        }));
      }
    };

    await pc.setRemoteDescription(sdp);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    if (this.signaling) {
      this.signaling.send(JSON.stringify({
        type: 'answer',
        from: this.peerId,
        to: from,
        sdp: answer
      }));
    }

    this.connections.set(from, pc);
  }

  /**
   * Handle incoming answer
   */
  private async handleAnswer(from: string, sdp: RTCSessionDescriptionInit): Promise<void> {
    const pc = this.connections.get(from);
    if (pc) {
      await pc.setRemoteDescription(sdp);
    }
  }

  /**
   * Handle ICE candidate
   */
  private async handleIceCandidate(from: string, candidate: RTCIceCandidateInit): Promise<void> {
    const pc = this.connections.get(from);
    if (pc) {
      await pc.addIceCandidate(candidate);
    }
  }

  /**
   * Setup data channel
   */
  private setupDataChannel(dc: RTCDataChannel, peerId: string): void {
    dc.onopen = () => {
      console.log(`Data channel open with ${peerId}`);
      this.dataChannels.set(peerId, dc);
      this.sendLocalState(dc);
    };

    dc.onmessage = (event) => {
      try {
        const remoteState: PeerState = JSON.parse(event.data);
        this.handleRemoteState(remoteState);
      } catch (error) {
        console.error('Error parsing remote state:', error);
      }
    };

    dc.onerror = (error) => {
      console.error(`Data channel error with ${peerId}:`, error);
    };

    dc.onclose = () => {
      console.log(`Data channel closed with ${peerId}`);
      this.dataChannels.delete(peerId);
      this.remoteStates.delete(peerId);
    };
  }

  /**
   * Send local state to peer
   */
  private sendLocalState(dc: RTCDataChannel): void {
    const state = {
      ...this.localState,
      timestamp: Date.now()
    };
    dc.send(JSON.stringify(state));
  }

  /**
   * Generate polynomial identity commitment for state
   */
  private generateStateCommitment(state: PeerState): { commitment: string; node: PolynomialIdentityNode } {
    // Convert state to bytes for commitment
    const stateBytes = new Uint8Array(
      state.peerId.length + 
      state.currentPolyhedron.length + 
      8 + // octonion (8 numbers * 8 bytes each = 64 bytes, but we'll use 8 bytes for simplicity)
      8   // timestamp
    );
    
    // Encode state data
    const encoder = new TextEncoder();
    const peerIdBytes = encoder.encode(state.peerId);
    const polyBytes = encoder.encode(state.currentPolyhedron);
    const octArray = octonionToArray(state.octonion);
    
    let offset = 0;
    stateBytes.set(peerIdBytes, offset);
    offset += peerIdBytes.length;
    stateBytes.set(polyBytes, offset);
    offset += polyBytes.length;
    
    // Encode octonion (8 numbers as 8 bytes each, simplified)
    for (let i = 0; i < 8; i++) {
      const val = Math.round(octArray[i] * 127); // Scale to byte range
      stateBytes[offset + i] = val & 0xFF;
    }
    offset += 8;
    
    // Encode timestamp (8 bytes)
    const timestampBytes = new BigUint64Array([BigInt(state.timestamp)]);
    const timestampArray = new Uint8Array(timestampBytes.buffer);
    stateBytes.set(timestampArray, offset);
    
    // Generate polynomial identity commitment
    const polynomialNode = polynomialIdentityCommitment(stateBytes);
    
    return {
      commitment: polynomialNode.commitment,
      node: polynomialNode
    };
  }

  /**
   * Verify state commitment using polynomial identity structure
   * 
   * MIGRATION: This replaces Merkle tree verification with polynomial identity.
   * All states must have polynomial commitments - legacy Merkle proofs are no longer accepted.
   */
  private verifyStateCommitment(state: PeerState): boolean {
    // Require polynomial commitment (migration: no longer optional)
    if (!state.polynomialCommitment || !state.polynomialNode) {
      console.warn('State missing polynomial commitment - rejecting (Merkle trees no longer supported)');
      return false;
    }
    
    try {
      // Regenerate commitment from state
      const { commitment } = this.generateStateCommitment(state);
      
      // Verify commitment matches
      return commitment === state.polynomialCommitment &&
             verifyPolynomialCommitment(state.polynomialNode, this.stateToBytes(state));
    } catch (error) {
      console.error('State commitment verification failed:', error);
      return false;
    }
  }

  /**
   * Convert state to bytes for commitment
   */
  private stateToBytes(state: PeerState): Uint8Array {
    const encoder = new TextEncoder();
    const peerIdBytes = encoder.encode(state.peerId);
    const polyBytes = encoder.encode(state.currentPolyhedron);
    const octArray = octonionToArray(state.octonion);
    
    const stateBytes = new Uint8Array(
      peerIdBytes.length + polyBytes.length + 8 + 8
    );
    
    let offset = 0;
    stateBytes.set(peerIdBytes, offset);
    offset += peerIdBytes.length;
    stateBytes.set(polyBytes, offset);
    offset += polyBytes.length;
    
    for (let i = 0; i < 8; i++) {
      const val = Math.round(octArray[i] * 127);
      stateBytes[offset + i] = val & 0xFF;
    }
    offset += 8;
    
    const timestampBytes = new BigUint64Array([BigInt(state.timestamp)]);
    const timestampArray = new Uint8Array(timestampBytes.buffer);
    stateBytes.set(timestampArray, offset);
    
    return stateBytes;
  }

  /**
   * Update local state
   */
  updateLocalState(polyhedron: string, fanoPoint: FanoPoint, octonion: Octonion): void {
    this.localState = {
      peerId: this.peerId,
      currentPolyhedron: polyhedron,
      fanoPoint,
      octonion,
      timestamp: Date.now()
    };

    // Generate polynomial identity commitment
    const { commitment, node } = this.generateStateCommitment(this.localState);
    this.localState.polynomialCommitment = commitment;
    this.localState.polynomialNode = node;

    // Broadcast to all peers
    for (const dc of this.dataChannels.values()) {
      if (dc.readyState === 'open') {
        this.sendLocalState(dc);
      }
    }

    // Notify callback
    if (this.onStateUpdate) {
      this.onStateUpdate(this.localState);
    }
  }

  /**
   * Handle remote state and compute consensus
   * 
   * MIGRATION: All states must have polynomial commitments.
   * Legacy Merkle tree-based states are rejected.
   */
  private handleRemoteState(remoteState: PeerState): void {
    // Require and verify polynomial commitment (migration: no longer optional)
    if (!remoteState.polynomialCommitment || !remoteState.polynomialNode) {
      console.warn(`Peer ${remoteState.peerId} sent state without polynomial commitment - rejecting (Merkle trees no longer supported)`);
      return; // Reject states without polynomial commitments
    }
    
    if (!this.verifyStateCommitment(remoteState)) {
      console.warn(`Invalid polynomial commitment from peer ${remoteState.peerId} - rejecting`);
      return; // Reject invalid state
    }
    
    // Store remote state
    this.remoteStates.set(remoteState.peerId, remoteState);

    // Compute multi-peer consensus
    const allRemoteStates = Array.from(this.remoteStates.values());
    const consensus = this.computeMultiPeerConsensus(allRemoteStates);
    
    // Update local state if consensus differs
    if (consensus.currentPolyhedron !== this.localState.currentPolyhedron ||
        consensus.fanoPoint !== this.localState.fanoPoint) {
      this.updateLocalState(
        consensus.currentPolyhedron,
        consensus.fanoPoint,
        consensus.octonion
      );
    }

    // Start periodic consensus computation if not already running
    if (!this.consensusInterval) {
      this.consensusInterval = window.setInterval(() => {
        this.computeAndApplyConsensus();
      }, 1000); // Every second
    }
  }

  /**
   * Compute consensus from all remote states and apply
   */
  private computeAndApplyConsensus(): void {
    const allRemoteStates = Array.from(this.remoteStates.values());
    if (allRemoteStates.length === 0) {
      return;
    }

    const consensus = this.computeMultiPeerConsensus(allRemoteStates);
    
    // Only update if consensus differs significantly
    const fanoChanged = consensus.fanoPoint !== this.localState.fanoPoint;
    const polyChanged = consensus.currentPolyhedron !== this.localState.currentPolyhedron;
    
    if (fanoChanged || polyChanged) {
      this.updateLocalState(
        consensus.currentPolyhedron,
        consensus.fanoPoint,
        consensus.octonion
      );
    }
  }

  /**
   * Compute consensus using Fano plane coordination
   * Enhanced for multi-peer consensus using Weyl group median
   * Verifies polynomial commitments before consensus
   * 
   * MIGRATION: All states must have polynomial commitments.
   */
  private computeFanoConsensus(local: PeerState, remote: PeerState): PeerState {
    // Require and verify polynomial commitments (migration: no longer optional)
    if (!local.polynomialCommitment || !local.polynomialNode) {
      console.warn('Local state missing polynomial commitment - using remote state');
      return remote;
    }
    if (!remote.polynomialCommitment || !remote.polynomialNode) {
      console.warn('Remote state missing polynomial commitment - using local state');
      return local;
    }
    
    if (!this.verifyStateCommitment(local)) {
      console.warn('Invalid local state commitment, using remote state');
      return remote;
    }
    if (!this.verifyStateCommitment(remote)) {
      console.warn('Invalid remote state commitment, using local state');
      return local;
    }
    
    // Universal alternation (∀): all must agree
    if (local.currentPolyhedron === remote.currentPolyhedron) {
      return local; // Consensus reached
    }

    // Use Fano multiplication to find common state
    const localFano = local.fanoPoint;
    const remoteFano = remote.fanoPoint;
    
    // Multiply Fano points to find consensus point
    const fanoResult = fanoMultiply(localFano, remoteFano);
    const consensusFano = fanoResult.point;
    
    // Multiply octonions to find consensus octonion
    const consensusOct = normalizeOctonion(
      octonionMultiply(local.octonion, remote.octonion)
    );

    // Choose polyhedron based on Fano point
    const polyhedron = this.fanoPointToPolyhedron(consensusFano);

    const consensusState: PeerState = {
      peerId: this.peerId,
      currentPolyhedron: polyhedron,
      fanoPoint: consensusFano,
      octonion: consensusOct,
      timestamp: Date.now()
    };
    
    // Generate polynomial commitment for consensus state
    const { commitment, node } = this.generateStateCommitment(consensusState);
    consensusState.polynomialCommitment = commitment;
    consensusState.polynomialNode = node;

    return consensusState;
  }

  /**
   * Compute multi-peer consensus using Weyl group median
   * Aggregates states from all connected peers
   */
  computeMultiPeerConsensus(peerStates: PeerState[]): PeerState {
    if (peerStates.length === 0) {
      return this.localState;
    }

    // Include local state
    const allStates = [this.localState, ...peerStates];

    // Universal alternation: all must agree on same polyhedron
    const polyhedronCounts = new Map<string, number>();
    for (const state of allStates) {
      const count = polyhedronCounts.get(state.currentPolyhedron) || 0;
      polyhedronCounts.set(state.currentPolyhedron, count + 1);
    }

    // Find majority polyhedron
    let maxCount = 0;
    let consensusPolyhedron = this.localState.currentPolyhedron;
    for (const [poly, count] of polyhedronCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        consensusPolyhedron = poly;
      }
    }

    // If all agree, use that polyhedron
    if (maxCount === allStates.length) {
      // All agree - compute average octonion
      let avgOct = zeroOctonion();
      for (const state of allStates) {
        avgOct = addOctonions(avgOct, state.octonion);
      }
      avgOct = normalizeOctonion(scaleOctonion(avgOct, 1 / allStates.length));

      const consensusState: PeerState = {
        peerId: this.peerId,
        currentPolyhedron: consensusPolyhedron,
        fanoPoint: this.localState.fanoPoint,
        octonion: avgOct,
        timestamp: Date.now(),
        polynomialCommitment: '', // Will be set below
        polynomialNode: {} as PolynomialIdentityNode // Will be set below
      };
      
      // Generate polynomial commitment for consensus state
      const { commitment, node } = this.generateStateCommitment(consensusState);
      consensusState.polynomialCommitment = commitment;
      consensusState.polynomialNode = node;

      return consensusState;
    }

    // Not all agree - use Weyl group median
    return this.weylGroupMedian(allStates);
  }

  /**
   * Compute Weyl group median for multi-agent consensus
   * Uses Fano plane geometry to find the "center" of all states
   */
  private weylGroupMedian(states: PeerState[]): PeerState {
    if (states.length === 0) {
      return this.localState;
    }

    // Convert all Fano points to octonions
    const octonions = states.map(s => s.octonion);

    // Compute geometric median in octonion space
    // This is the point that minimizes sum of distances
    let medianOct = octonions[0];
    const maxIterations = 10;
    const tolerance = 0.001;

    for (let iter = 0; iter < maxIterations; iter++) {
      let sumWeights = 0;
      let weightedSum = zeroOctonion();

      for (const oct of octonions) {
        const dist = octonionDistance(medianOct, oct);
        if (dist > tolerance) {
          const weight = 1 / dist;
          sumWeights += weight;
          weightedSum = addOctonions(weightedSum, scaleOctonion(oct, weight));
        }
      }

      if (sumWeights > 0) {
        const newMedian = scaleOctonion(weightedSum, 1 / sumWeights);
        const change = octonionDistance(medianOct, newMedian);
        medianOct = normalizeOctonion(newMedian);

        if (change < tolerance) {
          break; // Converged
        }
      }
    }

    // Find closest Fano point to median
    const consensusFano = this.octonionToFanoPoint(medianOct);
    const consensusPoly = this.fanoPointToPolyhedron(consensusFano);

    const consensusState: PeerState = {
      peerId: this.peerId,
      currentPolyhedron: consensusPoly,
      fanoPoint: consensusFano,
      octonion: medianOct,
      timestamp: Date.now(),
      polynomialCommitment: '', // Will be set below
      polynomialNode: {} as PolynomialIdentityNode // Will be set below
    };
    
    // Generate polynomial commitment for consensus state
    const { commitment, node } = this.generateStateCommitment(consensusState);
    consensusState.polynomialCommitment = commitment;
    consensusState.polynomialNode = node;

    return consensusState;
  }

  /**
   * Map octonion to closest Fano point
   */
  private octonionToFanoPoint(oct: Octonion): FanoPoint {
    // Find the largest imaginary component
    const components = [
      { point: 'e1' as FanoPoint, value: Math.abs(oct.a1) },
      { point: 'e2' as FanoPoint, value: Math.abs(oct.a2) },
      { point: 'e3' as FanoPoint, value: Math.abs(oct.a3) },
      { point: 'e4' as FanoPoint, value: Math.abs(oct.a4) },
      { point: 'e5' as FanoPoint, value: Math.abs(oct.a5) },
      { point: 'e6' as FanoPoint, value: Math.abs(oct.a6) },
      { point: 'e7' as FanoPoint, value: Math.abs(oct.a7) }
    ];

    components.sort((a, b) => b.value - a.value);
    return components[0].point;
  }

  /**
   * Map Fano point to polyhedron
   */
  private fanoPointToPolyhedron(fanoPoint: FanoPoint): string {
    // Map Fano points to polyhedra
    const mapping: Record<FanoPoint, string> = {
      'e0': 'point',
      'e1': 'tetrahedron',
      'e2': 'cube',
      'e3': 'octahedron',
      'e4': 'dodecahedron',
      'e5': 'icosahedron',
      'e6': 'cuboctahedron',
      'e7': 'icosidodecahedron'
    };
    return mapping[fanoPoint] || 'point';
  }

  /**
   * Set callback for state updates
   */
  onStateUpdateCallback(callback: (state: PeerState) => void): void {
    this.onStateUpdate = callback;
  }

  /**
   * Get all connected peers
   */
  getConnectedPeers(): string[] {
    return Array.from(this.connections.keys());
  }

  /**
   * Get all remote peer states
   */
  getRemoteStates(): PeerState[] {
    return Array.from(this.remoteStates.values());
  }

  /**
   * Get peer network statistics
   */
  getNetworkStats(): {
    connectedPeers: number;
    dataChannels: number;
    remoteStates: number;
  } {
    return {
      connectedPeers: this.connections.size,
      dataChannels: this.dataChannels.size,
      remoteStates: this.remoteStates.size
    };
  }

  /**
   * Disconnect from all peers
   */
  disconnect(): void {
    if (this.consensusInterval) {
      clearInterval(this.consensusInterval);
      this.consensusInterval = undefined;
    }

    for (const pc of this.connections.values()) {
      pc.close();
    }
    this.connections.clear();
    this.dataChannels.clear();
    this.remoteStates.clear();
    
    if (this.signaling) {
      this.signaling.close();
      this.signaling = null;
    }
  }
}

