import { describe, expect, it } from 'vitest';
import { DEFAULT_PARTICLE_SETTINGS } from '../config/particleConfig';
import { createParticlePool, sampleTargetsFromLuminanceField } from './particleEngine';
import { stepParticlePhysics, triggerPoolDisintegration } from './particlePhysics';
import { applyTargetsToPool } from './particleTransitions';

function createSettledPool() {
  const pool = createParticlePool(64);
  const field = new Float32Array(16 * 9).fill(0.8);
  const targets = sampleTargetsFromLuminanceField(
    field,
    16,
    9,
    36,
    'photo-05',
    ' .:-=+*#%@',
  );
  applyTargetsToPool(pool, targets, false);
  return pool;
}

describe('particlePhysics', () => {
  it('disintegrates and then reconstructs particles back to their targets', () => {
    const pool = createSettledPool();
    triggerPoolDisintegration(pool, 1.2);

    const disStep = stepParticlePhysics(
      pool,
      'DISINTEGRATING',
      16,
      100,
      { x: 0, y: 0, active: false },
      0,
      0,
      DEFAULT_PARTICLE_SETTINGS,
      false,
    );
    expect(disStep.particleMix).toBe(1);
    expect(disStep.maxDisplacement).toBeGreaterThan(0);

    let phase = 'RECONSTRUCTING' as typeof disStep.phase;
    for (let i = 0; i < 240; i++) {
      const res = stepParticlePhysics(
        pool,
        phase,
        16,
        100 + i * 16,
        { x: 0, y: 0, active: false },
        0,
        0,
        DEFAULT_PARTICLE_SETTINGS,
        false,
      );
      phase = res.phase;
      if (phase === 'IDLE') break;
    }
    expect(phase).toBe('IDLE');
  });

  it('applies cursor repulsion and attraction forces within interaction radius', () => {
    const repelPool = createSettledPool();
    const initialX = repelPool.x[0];
    const ptrX = initialX * 2 - 1 + 0.05;
    const ptrY = repelPool.y[0] * 2 - 1;

    stepParticlePhysics(
      repelPool,
      'IDLE',
      16,
      16,
      { x: ptrX, y: ptrY, active: true },
      0,
      0,
      { ...DEFAULT_PARTICLE_SETTINGS, forceMode: 'repel', cursorRadius: 0.35 },
      false,
    );
    expect(repelPool.vx[0]).toBeLessThan(0);

    const attractPool = createSettledPool();
    stepParticlePhysics(
      attractPool,
      'IDLE',
      16,
      16,
      { x: ptrX, y: ptrY, active: true },
      0,
      0,
      { ...DEFAULT_PARTICLE_SETTINGS, forceMode: 'attract', cursorRadius: 0.35 },
      false,
    );
    expect(attractPool.vx[0]).toBeGreaterThan(0);
  });

  it('preserves particle continuity during memory-to-memory transitions and respects reduced motion', () => {
    const pool = createSettledPool();
    const nextField = new Float32Array(16 * 9).fill(0.5);
    const nextTargets = sampleTargetsFromLuminanceField(
      nextField,
      16,
      9,
      36,
      'photo-01',
      ' .:-=+*#%@',
    );
    applyTargetsToPool(pool, nextTargets, true);
    expect(pool.count).toBe(nextTargets.count);

    // Reduced motion immediately settles particles
    const reduced = stepParticlePhysics(
      pool,
      'TRANSFORMING',
      16,
      16,
      { x: 0.5, y: 0.5, active: true },
      0,
      0,
      DEFAULT_PARTICLE_SETTINGS,
      true,
    );
    expect(reduced.phase).toBe('IDLE');
    expect(reduced.particleMix).toBe(0);
    expect(pool.x[0]).toBe(pool.targetX[0]);
  });
});

