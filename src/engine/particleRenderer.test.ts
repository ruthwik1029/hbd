import { describe, expect, it, vi } from 'vitest';
import { createParticlePool, sampleTargetsFromLuminanceField } from './particleEngine';
import { renderParticlePool } from './particleRenderer';
import { applyTargetsToPool } from './particleTransitions';

describe('particleRenderer', () => {
  it('renders PURE ASCII particles strictly via fillText without ever calling drawImage', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const drawImageSpy = vi.spyOn(ctx, 'drawImage');
    const fillTextSpy = vi.spyOn(ctx, 'fillText');

    const pool = createParticlePool(32);
    const field = new Float32Array(16).fill(0.8);
    const targets = sampleTargetsFromLuminanceField(
      field,
      4,
      4,
      12,
      'photo-05',
      ' .:-=+*#%@',
    );
    applyTargetsToPool(pool, targets, false);

    const res = renderParticlePool(
      ctx,
      pool,
      800,
      450,
      16 / 9,
      'pure-ascii',
      1,
      2,
      1,
    );

    expect(res.usedRasterDraw).toBe(false);
    expect(res.renderedCount).toBe(pool.count);
    expect(drawImageSpy).not.toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
  });

  it('renders PHOTO mode particles without errors', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const arcSpy = vi.spyOn(ctx, 'arc');

    const pool = createParticlePool(16);
    const field = new Float32Array(16).fill(0.8);
    const targets = sampleTargetsFromLuminanceField(
      field,
      4,
      4,
      8,
      'photo-05',
      ' .:-=+*#%@',
    );
    applyTargetsToPool(pool, targets, false);

    const res = renderParticlePool(ctx, pool, 800, 450, 16 / 9, 'photo', 0.8, 2, 1);
    expect(res.renderedCount).toBe(pool.count);
    expect(arcSpy).toHaveBeenCalled();
  });
});

