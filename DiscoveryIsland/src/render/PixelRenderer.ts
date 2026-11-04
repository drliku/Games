import * as THREE from 'three';
import { CONFIG } from '../config';

/**
 * Renders the 3D scene into a low-resolution target and upscales it with
 * nearest-neighbour sampling so every art pixel is a crisp square.
 *
 * The target is padded by one texel on every side, and an optional sub-texel
 * sampling offset is supported (used for pixel-stable orthographic cameras;
 * zero for the perspective follow camera).
 *
 * The same pass draws cartoon outlines from depth edges, computed per art pixel.
 */
export class PixelRenderer {
  readonly renderer: THREE.WebGLRenderer;
  private target: THREE.WebGLRenderTarget;
  private quadScene = new THREE.Scene();
  private quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private material: THREE.ShaderMaterial;

  /** Integer device pixels per art pixel. */
  factor = 3;
  /** Low-res size including the 1-texel padding on each side. */
  lowWidth = 1;
  lowHeight = 1;
  /** Visible (un-padded) low-res height, used to compute world units per texel. */
  visibleLowHeight = 1;
  private deviceWidth = 1;
  private deviceHeight = 1;
  private pixelSize: number = CONFIG.render.pixelSize;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(CONFIG.render.clearColor);

    this.target = this.createTarget(1, 1);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tColor: { value: this.target.texture },
        tDepth: { value: this.target.depthTexture },
        uLowSize: { value: new THREE.Vector2(1, 1) },
        uDeviceSize: { value: new THREE.Vector2(1, 1) },
        uFactor: { value: 1 },
        uOffset: { value: new THREE.Vector2() },
        uNear: { value: 0.1 },
        uFar: { value: 100 },
        uPerspective: { value: 1 },
        uOutline: { value: CONFIG.render.outlineStrength },
        uThreshold: { value: CONFIG.render.outlineDepthThreshold },
      },
      vertexShader: /* glsl */ `
        void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tColor;
        uniform sampler2D tDepth;
        uniform vec2 uLowSize;
        uniform vec2 uDeviceSize;
        uniform float uFactor;
        uniform vec2 uOffset;
        uniform float uNear;
        uniform float uFar;
        uniform float uPerspective;
        uniform float uOutline;
        uniform float uThreshold;

        // Linear distance from the camera (world units).
        float depthAt(vec2 texel) {
          float d = texture2D(tDepth, (texel + 0.5) / uLowSize).r;
          if (uPerspective > 0.5) return (uNear * uFar) / (uFar - d * (uFar - uNear));
          return uNear + d * (uFar - uNear);
        }

        void main() {
          vec2 texelPos = (gl_FragCoord.xy - uDeviceSize * 0.5) / uFactor + uLowSize * 0.5 + uOffset;
          vec2 texel = floor(texelPos);
          vec4 color = texture2D(tColor, (texel + 0.5) / uLowSize);

          if (uOutline > 0.0) {
            float d = depthAt(texel);
            float maxDiff = 0.0;
            maxDiff = max(maxDiff, depthAt(texel + vec2( 1.0, 0.0)) - d);
            maxDiff = max(maxDiff, depthAt(texel + vec2(-1.0, 0.0)) - d);
            maxDiff = max(maxDiff, depthAt(texel + vec2(0.0,  1.0)) - d);
            maxDiff = max(maxDiff, depthAt(texel + vec2(0.0, -1.0)) - d);
            // Relative threshold: the same edge reads the same near or far.
            float rel = maxDiff / max(d, 0.001);
            float edge = smoothstep(uThreshold, uThreshold * 2.0, rel);
            color.rgb *= 1.0 - edge * uOutline;
          }

          gl_FragColor = vec4(color.rgb, 1.0);
          #include <colorspace_fragment>
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    quad.frustumCulled = false;
    this.quadScene.add(quad);
  }

  /** Change pixelation at runtime (e.g. from a settings menu). */
  setPixelSize(size: number): void {
    this.pixelSize = Math.max(1, size);
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.deviceWidth = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.deviceHeight = Math.max(1, Math.floor(window.innerHeight * dpr));
    this.renderer.setSize(this.deviceWidth, this.deviceHeight, false);

    this.factor = Math.max(1, Math.round(this.pixelSize * dpr));
    const visW = Math.ceil(this.deviceWidth / this.factor);
    const visH = Math.ceil(this.deviceHeight / this.factor);
    this.visibleLowHeight = this.deviceHeight / this.factor;
    this.lowWidth = visW + 2;
    this.lowHeight = visH + 2;

    this.target.dispose();
    this.target = this.createTarget(this.lowWidth, this.lowHeight);
    const u = this.material.uniforms;
    u.tColor.value = this.target.texture;
    u.tDepth.value = this.target.depthTexture;
    u.uLowSize.value.set(this.lowWidth, this.lowHeight);
    u.uDeviceSize.value.set(this.deviceWidth, this.deviceHeight);
    u.uFactor.value = this.factor;
  }

  /**
   * @param subTexelOffset camera snapping remainder, in art pixels (right, up)
   */
  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera | THREE.OrthographicCamera, subTexelOffset: THREE.Vector2): void {
    const u = this.material.uniforms;
    u.uOffset.value.copy(subTexelOffset);
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
    u.uPerspective.value = (camera as THREE.PerspectiveCamera).isPerspectiveCamera ? 1 : 0;

    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  dispose(): void {
    this.target.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }

  private createTarget(w: number, h: number): THREE.WebGLRenderTarget {
    const depthTexture = new THREE.DepthTexture(w, h);
    depthTexture.type = THREE.UnsignedIntType;
    depthTexture.minFilter = THREE.NearestFilter;
    depthTexture.magFilter = THREE.NearestFilter;
    return new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      type: THREE.HalfFloatType,
      depthTexture,
      generateMipmaps: false,
    });
  }
}
