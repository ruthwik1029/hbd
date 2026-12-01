import { describe, expect, it } from 'vitest';
import { DEFAULT_PARTICLE_SETTINGS } from '../config/particleConfig';
import {
  createParticlePool,
  ParticleTargetCache,
  resolveParticleBudget,
  sampleTargetsFromLuminanceField,
  sampleTargetsFromRgba,
} from './particleEngine';

describe('particleEngine', () => {
  it('deterministically samples identical particle targets for the same portrait', () => {
    const w = 16;
    const h = 9;
    const rgba = new Uint8ClampedArray(w * h * 4).fill(180);

    const a = sampleTargetsFromRgba(rgba, w, h, 48, 'photo-05', ' .:-=+*#%@');
    const b = sampleTargetsFromRgba(rgba, w, h, 48, 'photo-05', ' .:-=+*#%@');

    expect(a.count).toBeGreaterThan(0);
    expect(a.count).toBe(b.count);
    expect(Array.from(a.x)).toEqual(Array.from(b.x));
    expect(Array.from(a.y)).toEqual(Array.from(b.y));
    expect(a.glyphs).toEqual(b.glyphs);
  });

  it('samples Pure ASCII particle targets directly from a luminance field', () => {
    const field = new Float32Array(20 * 10).fill(0.75);
    const sample = sampleTargetsFromLuminanceField(
      field,
      20,
      10,
      40,
      'photo-05',
      ' .:-=+*#%@',
    );
    expect(sample.count).toBeGreaterThan(0);
    expect(sample.luma[0]).toBeCloseTo(0.75, 4);
  });

  it('uses separate desktop and mobile budgets and caches targets', () => {
    const desktop = resolveParticleBudget(DEFAULT_PARTICLE_SETTINGS, false);
    const mobile = resolveParticleBudget(DEFAULT_PARTICLE_SETTINGS, true);
    expect(mobile).toBeLessThan(desktop);

    const pool = createParticlePool(100);
    expect(pool.capacity).toBe(100);

    const cache = new ParticleTargetCache();
    const field = new Float32Array(16).fill(0.5);
    const sample = sampleTargetsFromLuminanceField(field, 4, 4, 8, 'photo-01', ' .*#');
    cache.set('k1', sample);
    expect(cache.get('k1')).toBe(sample);
    cache.clear();
    expect(cache.get('k1')).toBeNull();
  });
});

