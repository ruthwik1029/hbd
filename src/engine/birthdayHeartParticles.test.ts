import { describe, expect, it, vi } from 'vitest';
import {
  createHeartParticlePool,
  sampleHeartContour,
  stepHeartParticles,
} from './birthdayHeartParticles';
import { renderHeartParticles } from './birthdayHeartRenderer';

describe('BirthdayHeartParticles & Renderer', () => {
  it('generates symmetrical heart contour and deterministic particle targets', () => {
    const left = sampleHeartContour(-Math.PI * 0.45);
    const right = sampleHeartContour(Math.PI * 0.45);
    expect(left.x).toBeCloseTo(-right.x, 5);
    expect(left.y).toBeCloseTo(right.y, 5);

    const poolA = createHeartParticlePool(400);
    const poolB = createHeartParticlePool(400);
    expect(poolA.targetX[10]).toBe(poolB.targetX[10]);
    expect(poolA.targetY[10]).toBe(poolB.targetY[10]);
  });

  it('converges particles from dispersed galaxy to heart targets and supports reduced motion', () => {
    const pool = createHeartParticlePool(200);
    stepHeartParticles(pool, 0.2, false, false, 0);
    const distEarly = Math.hypot(pool.x[0] - pool.targetX[0], pool.y[0] - pool.targetY[0]);

    stepHeartParticles(pool, 4.5, false, false, 0);
    const distSettled = Math.hypot(pool.x[0] - pool.targetX[0], pool.y[0] - pool.targetY[0]);
    expect(distSettled).toBeLessThan(distEarly);

    const reducedPool = createHeartParticlePool(120);
    stepHeartParticles(reducedPool, 0.1, true, false, 0);
    expect(reducedPool.x[5]).toBe(reducedPool.targetX[5]);
    expect(reducedPool.y[5]).toBe(reducedPool.targetY[5]);
  });

  it('renders strictly via fillText without SVG or image heart', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const fillTextSpy = vi.spyOn(ctx, 'fillText');
    const drawImageSpy = vi.spyOn(ctx, 'drawImage');

    const pool = createHeartParticlePool(100);
    stepHeartParticles(pool, 4.5, false, false, 0);
    const result = renderHeartParticles(ctx, pool, 1280, 800, 1);

    expect(result.usedSvgOrImageHeart).toBe(false);
    expect(result.renderedCount).toBe(100);
    expect(drawImageSpy).not.toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalledTimes(100);
  });
});

