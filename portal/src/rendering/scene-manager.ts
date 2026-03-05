/**
 * Scene Manager - Three.js Scene Setup
 * 
 * Manages WebGL2 renderer, camera, lighting, and scene graph
 */

import * as THREE from 'three';

export class SceneManager {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public canvas: HTMLCanvasElement;
  
  private animationId: number | null = null;
  private animationCallback?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    
    // Initialize scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);
    
    // Initialize camera
    const aspect = canvas.width / canvas.height || 1;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.set(0, 20, 30);
    this.camera.lookAt(0, 0, 0);
    
    // Initialize renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false
    });
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Setup lighting
    this.setupLighting();
    
    // Handle window resize
    window.addEventListener('resize', () => this.handleResize());
  }

  private setupLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    
    // Directional light (main)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 10);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
    
    // Point light (accent)
    const pointLight = new THREE.PointLight(0xffffff, 0.5);
    pointLight.position.set(-10, 10, -10);
    this.scene.add(pointLight);
  }

  private handleResize(): void {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(width, height, false);
  }

  /**
   * Start animation loop
   */
  public animate(callback?: () => void): void {
    this.animationCallback = callback;
    
    const loop = () => {
      this.animationId = requestAnimationFrame(loop);
      
      if (this.animationCallback) {
        this.animationCallback();
      }
      
      this.renderer.render(this.scene, this.camera);
    };
    
    loop();
  }

  /**
   * Stop animation loop
   */
  public stopAnimation(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Update camera position for orbital rotation
   */
  public updateCamera(time: number, radius: number = 30): void {
    this.camera.position.x = Math.cos(time * 0.0001) * radius;
    this.camera.position.z = Math.sin(time * 0.0001) * radius;
    this.camera.position.y = 20;
    this.camera.lookAt(0, 0, 0);
  }

  /**
   * Dispose of resources
   */
  public dispose(): void {
    this.stopAnimation();
    this.renderer.dispose();
    window.removeEventListener('resize', () => this.handleResize());
  }
}



