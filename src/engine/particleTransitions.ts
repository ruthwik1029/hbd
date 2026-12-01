import type { ParticlePool, ParticleTargetSample } from '../types/particle';

/**
 * Loads particle targets into the pool, either snapping immediately (initial load)
 * or preserving current positions for a continuous memory-to-memory transformation.
 */
export function applyTargetsToPool(
  pool: ParticlePool,
  targets: ParticleTargetSample,
  preservePositions: boolean,
): void {
  const nextCount = Math.min(pool.capacity, targets.count);
  const prevCount = pool.count;
  pool.count = nextCount;

  for (let i = 0; i < nextCount; i++) {
    const tx = targets.x[i];
    const ty = targets.y[i];

    pool.originX[i] = tx;
    pool.originY[i] = ty;
    pool.targetX[i] = tx;
    pool.targetY[i] = ty;
    pool.luma[i] = targets.luma[i];
    pool.size[i] = targets.size[i];
    pool.alpha[i] = targets.alpha[i];
    pool.seed[i] = targets.seed[i];
    pool.r[i] = targets.r[i];
    pool.g[i] = targets.g[i];
    pool.b[i] = targets.b[i];
    pool.glyphs[i] = targets.glyphs[i] ?? ' ';

    if (preservePositions && i < prevCount) {
      // Gentle lateral arc impulse during memory transformation
      pool.vx[i] += (pool.seed[i] - 0.5) * 0.004;
      pool.vy[i] += (pool.seed[i] - 0.5) * 0.003;
    } else if (preservePositions && prevCount > 0) {
      const donor = i % prevCount;
      pool.x[i] = pool.x[donor];
      pool.y[i] = pool.y[donor];
      pool.vx[i] = 0;
      pool.vy[i] = 0;
    } else {
      pool.x[i] = tx;
      pool.y[i] = ty;
      pool.vx[i] = 0;
      pool.vy[i] = 0;
    }
  }
}

