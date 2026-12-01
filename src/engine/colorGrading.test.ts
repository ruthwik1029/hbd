import { describe, expect, it } from 'vitest';
import { DEFAULT_COLOR_GRADING } from '../types/aurora';
import { gradeRgb, gradeRgba } from './colorGrading';

describe('colorGrading', () => {
  it('enhances brightness and vibrance while preventing highlight clipping', () => {
    const mid = gradeRgb(160, 120, 95, DEFAULT_COLOR_GRADING);
    expect(mid.r).toBeGreaterThan(160);
    expect(mid.r).toBeGreaterThan(mid.g);
    expect(mid.g).toBeGreaterThan(mid.b);

    const peak = gradeRgb(255, 255, 255, {
      ...DEFAULT_COLOR_GRADING,
      brightness: 0.25,
      highlightIntensity: 1.4,
    });
    expect(peak.r).toBeLessThanOrEqual(255);
    expect(peak.g).toBeLessThanOrEqual(255);
    expect(peak.b).toBeLessThanOrEqual(255);
  });

  it('lifts deep shadows gently without blowing out dark backgrounds', () => {
    const dark = gradeRgb(10, 10, 12, DEFAULT_COLOR_GRADING);
    expect(dark.r).toBeGreaterThan(10);
    expect(dark.r).toBeLessThan(85);
  });

  it('preserves alpha channel in gradeRgba and keeps skin tones natural', () => {
    const graded = gradeRgba(185, 138, 112, 192, DEFAULT_COLOR_GRADING);
    expect(graded.a).toBe(192);
    expect(graded.r).toBeGreaterThan(graded.g);
    expect(graded.g).toBeGreaterThan(graded.b);
  });
});

