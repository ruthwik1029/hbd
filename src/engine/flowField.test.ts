import { describe, expect, it } from 'vitest';
import { sampleAuroraWave, sampleFlowField } from './flowField';

describe('flowField & auroraWave', () => {
  it('computes deterministic, bounded 2D flow vectors', () => {
    const a = { fx: 0, fy: 0 };
    const b = { fx: 0, fy: 0 };

    sampleFlowField(0.42, 0.58, 3.2, a);
    sampleFlowField(0.42, 0.58, 3.2, b);

    expect(a).toEqual(b);
    expect(Math.hypot(a.fx, a.fy)).toBeCloseTo(1, 5);
  });

  it('evaluates aurora wave intensity cleanly within [0, 1]', () => {
    for (let t = 0; t < 10; t += 0.5) {
      const w = sampleAuroraWave(0.5, 0.5, t, 1);
      expect(w).toBeGreaterThanOrEqual(0);
      expect(w).toBeLessThanOrEqual(1);
    }
  });
});

