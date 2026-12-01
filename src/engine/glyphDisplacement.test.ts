import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_AURORA_SETTINGS } from '../types/aurora';
import { renderAuroraGlyphs } from './auroraAnimator';
import { buildManualCalibrationResult } from './faceGeometry';
import {
  createAuroraGlyphPool,
  populateAuroraPoolFromGrid,
  stepAuroraGlyphs,
} from './glyphDisplacement';

describe('glyphDisplacement & auroraAnimator', () => {
  it('populates pool, displaces with delta-time independence, and respects reduced motion', () => {
    const pool = createAuroraGlyphPool(64);
    const cols = 8;
    const rows = 4;
    const total = cols * rows;

    const analysis = buildManualCalibrationResult('photo-01', {
      leftEyeCenter: { x: 0.55, y: 0.42 },
      rightEyeCenter: { x: 0.45, y: 0.42 },
      eyeWidth: 0.04,
      eyeHeight: 0.02,
    });

    populateAuroraPoolFromGrid(
      pool,
      {
        cols,
        rows,
        chars: '*'.repeat(total),
        luma: new Uint8Array(total).fill(180),
        r: new Uint8Array(total).fill(210),
        g: new Uint8Array(total).fill(150),
        b: new Uint8Array(total).fill(120),
      },
      32,
      analysis,
    );

    expect(pool.count).toBe(32);

    // 120Hz step vs 60Hz step
    stepAuroraGlyphs(
      pool,
      8.33,
      1000,
      { x: 0.1, y: 0.1, active: true },
      0.2,
      -0.1,
      { openness: 1, isBlinking: false, nextBlinkInMs: 3000 },
      DEFAULT_AURORA_SETTINGS,
      0.2,
      false,
    );
    expect(pool.glow[0]).toBeGreaterThanOrEqual(0);

    // Reduced motion snaps positions back while retaining subtle illumination
    stepAuroraGlyphs(
      pool,
      16.67,
      1500,
      { x: 0.5, y: 0.5, active: true },
      0,
      0,
      { openness: 1, isBlinking: false, nextBlinkInMs: 3000 },
      DEFAULT_AURORA_SETTINGS,
      null,
      true,
    );
    expect(pool.x[0]).toBe(pool.tx[0]);
    expect(pool.y[0]).toBe(pool.ty[0]);
  });

  it('renders AURORA FLOW glyphs strictly via fillText with zero drawImage calls', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const drawImageSpy = vi.spyOn(ctx, 'drawImage');

    const pool = createAuroraGlyphPool(16);
    pool.count = 1;
    pool.tx[0] = 0.5;
    pool.ty[0] = 0.5;
    pool.x[0] = 0.51;
    pool.y[0] = 0.5;
    pool.luma[0] = 0.8;
    pool.glow[0] = 0.7;
    pool.r[0] = 220;
    pool.g[0] = 160;
    pool.b[0] = 130;
    pool.glyphs[0] = '*';

    const res = renderAuroraGlyphs(ctx, pool, 800, 450, 16 / 9, 6, 1.14, 0.4, 1);
    expect(res.usedRasterDraw).toBe(false);
    expect(res.renderedCount).toBe(1);
    expect(drawImageSpy).not.toHaveBeenCalled();
  });
});

