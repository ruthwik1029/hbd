import { PARTICLE_PRESETS } from '../config/particleConfig';
import type { PointerState } from '../types/experience';
import type {
  ParticlePhase,
  ParticlePool,
  ParticleSettings,
} from '../types/particle';

export interface ParticleStepResult {
  readonly phase: ParticlePhase;
  readonly particleMix: number;
  readonly maxDisplacement: number;
}

/**
 * Initiates a controlled cinematic disintegration impulse from the portrait's
 * resting coordinates, preserving initial silhouette before spreading.
 */
export function triggerPoolDisintegration(
  pool: ParticlePool,
  strength: number,
): void {
  const safeStrength = Math.min(2, Math.max(0.2, strength));
  for (let i = 0; i < pool.count; i++) {
    const dx = pool.x[i] - 0.5;
    const dy = pool.y[i] - 0.45;
    const dist = Math.max(0.05, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx) + (pool.seed[i] - 0.5) * 1.4;
    const impulse = (0.004 + pool.seed[i] * 0.009) * safeStrength * (0.6 + dist);

    pool.vx[i] += Math.cos(angle) * impulse;
    pool.vy[i] += Math.sin(angle) * impulse - 0.0015 * safeStrength;
  }
}

/**
 * Advances particle physics using pre-allocated typed buffers (zero per-frame allocation).
 * Supports disintegration, spring-damper reconstruction, memory transformation,
 * cursor attraction/repulsion, and reduced-motion settling.
 */
export function stepParticlePhysics(
  pool: ParticlePool,
  currentPhase: ParticlePhase,
  dtMs: number,
  elapsedMs: number,
  pointer: PointerState,
  pointerVelX: number,
  pointerVelY: number,
  settings: ParticleSettings,
  reducedMotion: boolean,
): ParticleStepResult {
  if (!settings.enabled || pool.count === 0 || reducedMotion) {
    for (let i = 0; i < pool.count; i++) {
      pool.x[i] = pool.targetX[i];
      pool.y[i] = pool.targetY[i];
      pool.vx[i] = 0;
      pool.vy[i] = 0;
    }
    return { phase: 'IDLE', particleMix: 0, maxDisplacement: 0 };
  }

  const dtScale = Math.min(2.5, Math.max(0.2, dtMs / 16.667));
  const preset = PARTICLE_PRESETS[settings.preset];
  const damping = Math.pow(preset.damping, dtScale);

  const ptrX = (pointer.x + 1) * 0.5;
  const ptrY = (pointer.y + 1) * 0.5;
  const radius = Math.max(0.05, settings.cursorRadius);
  const radiusSq = radius * radius;
  const forceSign = settings.forceMode === 'attract' ? -1 : 1;
  const intensity = Math.min(1.8, Math.max(0.2, settings.intensity));

  const isScatteredOrDisintegrating =
    currentPhase === 'DISINTEGRATING' || currentPhase === 'SCATTERED';

  const springStrength = isScatteredOrDisintegrating
    ? 0.002
    : preset.spring * settings.reconstructionSpeed * (currentPhase === 'TRANSFORMING' ? 0.85 : 1);

  let maxDisp = 0;
  let totalSpeed = 0;

  for (let i = 0; i < pool.count; i++) {
    let x = pool.x[i];
    let y = pool.y[i];
    let vx = pool.vx[i];
    let vy = pool.vy[i];

    const tx = pool.targetX[i];
    const ty = pool.targetY[i];

    // 1. Spring attraction toward target (weakened when scattered)
    const dxTarget = tx - x;
    const dyTarget = ty - y;
    vx += dxTarget * springStrength * dtScale;
    vy += dyTarget * springStrength * dtScale;

    // 2. Subtle ambient drift when disintegrating/scattered
    if (isScatteredOrDisintegrating) {
      const phaseAngle = elapsedMs * 0.0012 + pool.seed[i] * 6.283;
      vx += Math.cos(phaseAngle) * preset.ambientAmplitude * settings.disintegrationStrength * dtScale;
      vy += Math.sin(phaseAngle * 0.8) * preset.ambientAmplitude * settings.disintegrationStrength * dtScale;
    }

    // 3. Cursor attraction / repulsion + velocity wave disturbance
    if (pointer.active) {
      const cdx = x - ptrX;
      const cdy = y - ptrY;
      const distSq = cdx * cdx + cdy * cdy;

      if (distSq < radiusSq && distSq > 0.000004) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / radius;
        const force = falloff * falloff * 0.0045 * intensity * forceSign;
        vx += (cdx / dist) * force * dtScale;
        vy += (cdy / dist) * force * dtScale;

        // Pointer movement wave disturbance
        vx += pointerVelX * falloff * 0.08 * intensity;
        vy += pointerVelY * falloff * 0.08 * intensity;
      }
    }

    vx *= damping;
    vy *= damping;

    x = Math.min(1.15, Math.max(-0.15, x + vx * dtScale));
    y = Math.min(1.15, Math.max(-0.15, y + vy * dtScale));

    pool.x[i] = x;
    pool.y[i] = y;
    pool.vx[i] = vx;
    pool.vy[i] = vy;

    const disp = Math.hypot(x - tx, y - ty);
    if (disp > maxDisp) maxDisp = disp;
    totalSpeed += Math.hypot(vx, vy);
  }

  const avgSpeed = totalSpeed / Math.max(1, pool.count);
  let nextPhase: ParticlePhase = currentPhase;

  if (currentPhase === 'DISINTEGRATING' && avgSpeed < 0.0022) {
    nextPhase = 'SCATTERED';
  } else if (
    (currentPhase === 'RECONSTRUCTING' || currentPhase === 'TRANSFORMING') &&
    maxDisp < 0.008 &&
    avgSpeed < 0.0008
  ) {
    for (let i = 0; i < pool.count; i++) {
      pool.x[i] = pool.targetX[i];
      pool.y[i] = pool.targetY[i];
      pool.vx[i] = 0;
      pool.vy[i] = 0;
    }
    nextPhase = 'IDLE';
  }

  let particleMix = 0;
  if (nextPhase === 'DISINTEGRATING' || nextPhase === 'SCATTERED') {
    particleMix = 1;
  } else if (nextPhase === 'RECONSTRUCTING' || nextPhase === 'TRANSFORMING') {
    particleMix = Math.min(1, Math.max(0.15, maxDisp * 14));
  } else if (pointer.active && maxDisp > 0.004) {
    particleMix = Math.min(0.85, maxDisp * 12);
  }

  return {
    phase: nextPhase,
    particleMix,
    maxDisplacement: maxDisp,
  };
}

