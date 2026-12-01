import {
  BIRTHDAY_HEART_COLORS,
  BIRTHDAY_HEART_PALETTE,
  BIRTHDAY_HEART_TIMING,
} from '../config/birthdayHeartConfig';

export interface HeartParticlePool {
  readonly count: number;
  readonly x: Float32Array; // normalized [-1..1]
  readonly y: Float32Array;
  readonly startX: Float32Array;
  readonly startY: Float32Array;
  readonly targetX: Float32Array;
  readonly targetY: Float32Array;
  readonly radial: Float32Array; // [0..1] distance from heart center
  readonly angle: Float32Array;
  readonly speed: Float32Array;
  readonly sizeScale: Float32Array;
  readonly alpha: Float32Array;
  readonly spiralDir: Float32Array; // -1 or +1
  readonly colorIndex: Uint8Array;
  readonly glyphIndex: Uint8Array;
  readonly isOrbitMote: Uint8Array;
}

/**
 * Evaluates a classic symmetrical parametric heart curve in normalized [-1, 1] space.
 */
export function sampleHeartContour(t: number): { readonly x: number; readonly y: number } {
  const sinT = Math.sin(t);
  const rawX = 16 * sinT * sinT * sinT;
  const rawY = -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  );
  return {
    x: rawX / 17.5,
    y: (rawY - 1.5) / 17.5,
  };
}

function deterministicHash(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Builds deterministic typed-array particle buffers for the Red ASCII Galaxy Heart.
 */
export function createHeartParticlePool(count: number): HeartParticlePool {
  const safeCount = Math.max(64, count);
  const x = new Float32Array(safeCount);
  const y = new Float32Array(safeCount);
  const startX = new Float32Array(safeCount);
  const startY = new Float32Array(safeCount);
  const targetX = new Float32Array(safeCount);
  const targetY = new Float32Array(safeCount);
  const radial = new Float32Array(safeCount);
  const angle = new Float32Array(safeCount);
  const speed = new Float32Array(safeCount);
  const sizeScale = new Float32Array(safeCount);
  const alpha = new Float32Array(safeCount);
  const spiralDir = new Float32Array(safeCount);
  const colorIndex = new Uint8Array(safeCount);
  const glyphIndex = new Uint8Array(safeCount);
  const isOrbitMote = new Uint8Array(safeCount);

  const goldenAngle = 2.399963229728653;

  for (let i = 0; i < safeCount; i++) {
    const u1 = deterministicHash(i + 1);
    const u2 = deterministicHash(i * 3 + 7);
    const u3 = deterministicHash(i * 5 + 13);

    // Symmetrical pairing on even/odd indices for crisp heart lobes
    const pairIdx = i >> 1;
    const sign = i % 2 === 0 ? 1 : -1;
    const t = ((pairIdx * goldenAngle) % Math.PI) * sign;
    // Bias radial density toward outer contour for a sharp heart silhouette + rich interior
    const r = i < safeCount * 0.28 ? 0.94 + u1 * 0.06 : 0.16 + Math.pow(u1, 0.48) * 0.82;
    const contour = sampleHeartContour(t);
    const tx = contour.x * r;
    const ty = contour.y * r;

    // Dispersed galaxy starting coordinates across [-1.35..1.35]
    const galaxyTheta = i * goldenAngle;
    const galaxyRadius = 0.55 + u2 * 0.95;
    const sx = Math.cos(galaxyTheta) * galaxyRadius;
    const sy = Math.sin(galaxyTheta) * galaxyRadius;

    x[i] = sx;
    y[i] = sy;
    startX[i] = sx;
    startY[i] = sy;
    targetX[i] = tx;
    targetY[i] = ty;
    radial[i] = r;
    angle[i] = u3 * Math.PI * 2;
    speed[i] = 0.65 + u2 * 0.85;
    sizeScale[i] = 0.72 + u3 * 0.75;
    alpha[i] = 0.55 + u1 * 0.45;
    spiralDir[i] = i % 2 === 0 ? 1 : -1;
    colorIndex[i] =
      r > 0.88 && u2 > 0.55
        ? 4 // soft red-pink highlight along outer rim
        : Math.floor(u3 * (BIRTHDAY_HEART_COLORS.length - 1));
    glyphIndex[i] = i % BIRTHDAY_HEART_PALETTE.length;
    isOrbitMote[i] = i >= safeCount - Math.floor(safeCount * 0.05) ? 1 : 0;
  }

  return {
    count: safeCount,
    x,
    y,
    startX,
    startY,
    targetX,
    targetY,
    radial,
    angle,
    speed,
    sizeScale,
    alpha,
    spiralDir,
    colorIndex,
    glyphIndex,
    isOrbitMote,
  };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Advances the Red ASCII Galaxy Heart reverse-explosion using elapsed/delta time
 * so 60Hz, 90Hz, and 120Hz displays converge identically.
 */
export function stepHeartParticles(
  pool: HeartParticlePool,
  elapsedSec: number,
  reducedMotion: boolean,
  burstingOut: boolean,
  burstElapsedSec: number,
): void {
  const {
    galaxyIntroEndSec,
    attractionEndSec,
    convergenceEndSec,
  } = BIRTHDAY_HEART_TIMING;

  if (reducedMotion && !burstingOut) {
    for (let i = 0; i < pool.count; i++) {
      pool.x[i] = pool.targetX[i];
      pool.y[i] = pool.targetY[i];
    }
    return;
  }

  if (burstingOut) {
    const b = Math.min(1, burstElapsedSec * 1.4);
    const push = 1 + b * 2.2;
    for (let i = 0; i < pool.count; i++) {
      pool.x[i] = pool.targetX[i] * push + Math.cos(pool.angle[i]) * b * 0.6;
      pool.y[i] = pool.targetY[i] * push + Math.sin(pool.angle[i]) * b * 0.6;
    }
    return;
  }

  const breathe = elapsedSec > convergenceEndSec
    ? 1 + Math.sin((elapsedSec - convergenceEndSec) * 1.9) * 0.015
    : 1;

  for (let i = 0; i < pool.count; i++) {
    if (pool.isOrbitMote[i] === 1) {
      const orbitA = pool.angle[i] + elapsedSec * 0.45 * pool.spiralDir[i];
      const orbitR = 0.98 + Math.sin(elapsedSec + i) * 0.08;
      pool.x[i] = Math.cos(orbitA) * orbitR;
      pool.y[i] = Math.sin(orbitA) * orbitR * 0.9;
      continue;
    }

    if (elapsedSec <= galaxyIntroEndSec) {
      // Stage 1: Dispersed universe orbital drift
      const drift = elapsedSec * 0.25 * pool.speed[i];
      const cosD = Math.cos(drift * pool.spiralDir[i]);
      const sinD = Math.sin(drift * pool.spiralDir[i]);
      const sx = pool.startX[i];
      const sy = pool.startY[i];
      pool.x[i] = sx * cosD - sy * sinD;
      pool.y[i] = sx * sinD + sy * cosD;
      continue;
    }

    // Outer silhouette forms slightly earlier than interior detail
    const outerLead = (1 - pool.radial[i]) * 0.35;
    const convDuration = Math.max(0.5, convergenceEndSec - galaxyIntroEndSec);
    const rawProgress = (elapsedSec - galaxyIntroEndSec - outerLead) / convDuration;
    const progress = Math.min(1, Math.max(0, rawProgress));
    const eased = easeInOutCubic(progress);

    // Stage 2 & 3: Gravitational attraction + spiral convergence
    const spiralAngle =
      (1 - eased) * (elapsedSec < attractionEndSec ? 1.4 : 2.3) * pool.spiralDir[i] * (1 - progress * 0.6);
    const sx = pool.startX[i];
    const sy = pool.startY[i];
    const rotX = sx * Math.cos(spiralAngle) - sy * Math.sin(spiralAngle);
    const rotY = sx * Math.sin(spiralAngle) + sy * Math.cos(spiralAngle);

    const tx = pool.targetX[i] * breathe;
    const ty = pool.targetY[i] * breathe;

    // Subtle internal shimmer once settled
    const settleShimmer =
      progress >= 0.98
        ? Math.sin(elapsedSec * 2.2 + pool.angle[i]) * 0.004
        : 0;

    pool.x[i] = rotX + (tx - rotX) * eased + settleShimmer;
    pool.y[i] = rotY + (ty - rotY) * eased + settleShimmer;
  }
}

