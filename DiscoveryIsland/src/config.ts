// Central tuning values. Everything a designer may want to tweak lives here.

export const CONFIG = {
  render: {
    /**
     * Size of one "art pixel" in CSS pixels. 1 = no pixelation, 2 = default
     * soft retro look, 3+ = chunky. Rounded to whole device pixels so every
     * art pixel is exactly the same size on screen.
     */
    pixelSize: 2,
    /** Darkening applied to silhouettes (depth edges). 0 disables outlines. */
    outlineStrength: 0.42,
    /** Relative depth jump (fraction of distance) that counts as an edge. */
    outlineDepthThreshold: 0.045,
    /** Shadow map resolution (one directional light). */
    shadowMapSize: 2048,
    /** Half-extent of the area around the camera that receives shadows. */
    shadowRadius: 20,
    /** Sky / fog colour. */
    clearColor: 0xbfe8f2,
    fogNear: 40,
    fogFar: 115,
  },

  camera: {
    /** Vertical field of view (degrees). */
    fov: 42,
    /** Distance from the look-at point to the camera. */
    distance: 7.2,
    /** Default pitch (degrees above horizontal) and the allowed range when dragging. */
    pitchDeg: 24,
    minPitchDeg: 14,
    maxPitchDeg: 55,
    /** Height above the player's feet the camera looks at. */
    lookHeight: 1.45,
    /** How far ahead of the player the camera aims (keeps the player in the lower third). */
    lookAhead: 1.2,
    /** Position follow smoothing (1/s). */
    followSharpness: 9,
    /** How quickly the camera swings behind the player while walking forward (1/s). */
    autoYawSharpness: 1.3,
    /** Seconds after a mouse drag before auto-follow resumes. */
    dragCooldown: 1.6,
    /** Radians per pixel of mouse drag. */
    dragSensitivity: 0.006,
  },

  player: {
    radius: 0.38,
    // Tuned to the clips' strides (walk ≈1.2–1.3 u/s, run ≈4.1–4.5 u/s at 1×
    // playback); the AnimationController scales playback so feet stay planted.
    walkSpeed: 1.7,
    runSpeed: 4.4,
    /** Exponential rates (1/s) – how quickly velocity reaches the target. */
    acceleration: 14,
    deceleration: 16,
    /** How quickly the character turns toward its movement direction (1/s). */
    turnSharpness: 12,
    /** Below this speed the character is considered idle. */
    idleThreshold: 0.25,
    /** Take-off speed (units/s). With gravity 24 a full jump peaks at ≈1.1 units. */
    jumpSpeed: 7.2,
    gravity: 24,
    /** Extra gravity while falling, for a snappier landing. */
    fallGravityMultiplier: 1.35,
    maxFallSpeed: 20,
    /** Fraction of ground acceleration available mid-air. */
    airControl: 0.45,
    /** Grace time to jump after walking off a ledge, and how early a press is remembered (s). */
    coyoteTime: 0.1,
    jumpBuffer: 0.12,
    /** Faces the plaza and the buildings beyond it. */
    spawn: { x: 5.5, z: 9.5, facingDeg: 205 },
    /** Uniform scale applied to the imported character (model is 1.7 units tall). */
    modelScale: 1.0,
  },

  animation: {
    crossFade: 0.25,
    /** Keep feet planted by adjusting playback speed to actual movement speed. */
    matchSpeedToStride: true,
  },

  interaction: {
    /** Extra reach added to each interactable's radius. */
    reach: 0.4,
    messageDuration: 3.2,
  },

  audio: {
    masterVolume: 0.8,
    musicVolume: 0.45,
    sfxVolume: 0.7,
    /**
     * Optional audio files (placed in /public/assets/audio). When a value is
     * null — or the file fails to load — a built-in synthesiser is used, so the
     * game never depends on missing or external files.
     */
    files: {
      music: null as string | null,
      footstep: null as string | null,
      interact: null as string | null,
    },
  },

  world: {
    seed: 1337,
    /** Base coastline radius (the northern headland bulges out further). */
    islandRadius: 150,
    waterLevel: -0.55,
    /** Resolution of the ground mask (paths, plaza, tarmac) covering the whole island. */
    groundMaskSize: 2048,
    /** Size of the wrapping window the trample (crushed plants) map covers. */
    trampleExtent: 72,
    /** Static scenery is grouped into square chunks of this size for culling. */
    chunkSize: 48,
  },

  assets: {
    character: 'assets/character/coral_sprite.glb',
    horses: Array.from({ length: 15 }, (_, i) => `assets/ranch/horse${i + 1}.glb`),
    cowboy: 'assets/ranch/cowboy.glb',
    planes: Array.from({ length: 15 }, (_, i) => `assets/airfield/plane${i + 1}.glb`),
    trees: Array.from({ length: 12 }, (_, i) => `assets/trees/tree${i + 1}.glb`),
  },

  storageKey: 'brainmaze.discovery-island.settings.v1',
} as const;

export type GameConfig = typeof CONFIG;
