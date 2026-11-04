// Small math helpers shared across systems.

/** Frame-rate independent exponential smoothing factor. */
export function dampFactor(sharpness: number, dt: number): number {
  return 1 - Math.exp(-sharpness * dt);
}

export function damp(current: number, target: number, sharpness: number, dt: number): number {
  return current + (target - current) * dampFactor(sharpness, dt);
}

/** Shortest signed angle difference (radians) from a to b. */
export function angleDelta(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function dampAngle(current: number, target: number, sharpness: number, dt: number): number {
  return current + angleDelta(current, target) * dampFactor(sharpness, dt);
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export const DEG2RAD = Math.PI / 180;
