import { describe, expect, it } from 'vitest';
import { ASCII_PALETTES } from '../config/ascii';
import {
  adjustLuminance,
  computeGridGeometry,
  enhanceFacialDetail,
  mapLuminanceToChar,
  normalizeLuminanceRange,
  rgbToLuminance,
  sampleRgbaToAsciiGrid,
} from './asciiEngine';

describe('asciiEngine', () => {
  it('computes perceptual BT.709 luminance accurately', () => {
    expect(rgbToLuminance(0, 0, 0)).toBe(0);
    expect(rgbToLuminance(255, 255, 255)).toBeCloseTo(1, 5);
    expect(rgbToLuminance(255, 0, 0)).toBeCloseTo(0.2126, 4);
    expect(rgbToLuminance(0, 255, 0)).toBeCloseTo(0.7152, 4);
    expect(rgbToLuminance(0, 0, 255)).toBeCloseTo(0.0722, 4);
  });

  it('suppresses deep background noise and prevents blown-out highlights', () => {
    const profile = { contrast: 1.4, brightness: 0.1, gamma: 0.9 };
    expect(adjustLuminance(0.02, profile)).toBe(0);
    const bright = adjustLuminance(0.98, profile);
    expect(bright).toBeLessThanOrEqual(0.98);
    expect(bright).toBeGreaterThan(0.88);
  });

  it('normalizes tonal range across low-contrast fields without clipping', () => {
    const field = new Float32Array([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
    normalizeLuminanceRange(field);
    expect(field[0]).toBeLessThan(0.15);
    expect(field[field.length - 1]).toBeGreaterThan(0.85);
  });

  it('enhances local facial detail contrast around edges', () => {
    const field = new Float32Array([
      0.5, 0.5, 0.5,
      0.5, 0.8, 0.5,
      0.5, 0.5, 0.5,
    ]);
    const enhanced = enhanceFacialDetail(field, 3, 3, 0.5);
    expect(enhanced[4]).toBeGreaterThan(0.8);
  });

  it('maps normalized luminance to calibrated minimal, detailed, and dense ramps', () => {
    for (const id of ['minimal', 'detailed', 'dense'] as const) {
      const ramp = ASCII_PALETTES[id].ramp;
      expect(mapLuminanceToChar(0, ramp)).toBe(ramp[0]);
      expect(mapLuminanceToChar(1, ramp)).toBe(ramp[ramp.length - 1]);
    }
    expect(ASCII_PALETTES.detailed.ramp).not.toContain('%');
  });

  it('preserves 16:9 portrait aspect ratio on both desktop and mobile viewports', () => {
    const desktop = computeGridGeometry(1440, 900, 1280, 720, 'high', false);
    expect(desktop.drawWidth / desktop.drawHeight).toBeCloseTo(16 / 9, 2);
    expect(desktop.cols).toBeGreaterThan(desktop.rows);

    const mobile = computeGridGeometry(375, 812, 1280, 720, 'high', true);
    expect(mobile.drawWidth).toBeCloseTo(375, 1);
    expect(mobile.drawWidth / mobile.drawHeight).toBeCloseTo(16 / 9, 2);
    expect(mobile.cols).toBeLessThan(desktop.cols);
  });

  it('samples RGBA buffers into an AsciiGrid preserving spatial luminance gradients', () => {
    const width = 4;
    const height = 2;
    const rgba = new Uint8ClampedArray(width * height * 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const val = x >= 2 ? 255 : 0;
        rgba[idx] = val;
        rgba[idx + 1] = val;
        rgba[idx + 2] = val;
        rgba[idx + 3] = 255;
      }
    }

    const grid = sampleRgbaToAsciiGrid(
      rgba,
      width,
      height,
      4,
      2,
      'minimal',
      { contrast: 1, brightness: 0, gamma: 1 },
      { dither: false, enhanceDetail: false },
    );

    expect(grid.cols).toBe(4);
    expect(grid.rows).toBe(2);
    expect(grid.chars).toHaveLength(8);
    expect(grid.luma[0]).toBe(0);
    expect(grid.luma[3]).toBe(255);
    expect(grid.chars[0]).toBe(' ');
    expect(grid.chars[3]).toBe('#');
  });
});
