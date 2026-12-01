import { describe, expect, it } from 'vitest';
import { DEFAULT_PURE_ASCII_SETTINGS, PURE_ASCII_PALETTES } from '../config/pureAscii';
import { DEFAULT_COLOR_GRADING } from '../types/aurora';
import { gradeRgb } from './colorGrading';
import { buildManualCalibrationResult } from './faceGeometry';
import {
  computePureAsciiGeometry,
  computePureColorField,
  computePureLuminanceField,
  deformLuminanceFieldForFace,
  mapLuminanceFieldToPureAscii,
} from './pureAsciiEngine';

describe('pureAsciiEngine', () => {
  it('preserves 16:9 aspect ratio and adapts density across Balanced, High, and Ultra', () => {
    const balanced = computePureAsciiGeometry(1440, 900, 1280, 720, 'balanced', false);
    const high = computePureAsciiGeometry(1440, 900, 1280, 720, 'high', false);
    const ultra = computePureAsciiGeometry(1440, 900, 1280, 720, 'ultra', false);

    expect(balanced.cols).toBeLessThan(high.cols);
    expect(high.cols).toBeLessThan(ultra.cols);
    expect(ultra.drawWidth / ultra.drawHeight).toBeCloseTo(16 / 9, 2);

    const mobile = computePureAsciiGeometry(375, 812, 1280, 720, 'ultra', true);
    expect(mobile.cols).toBeLessThan(ultra.cols);
    expect(mobile.drawWidth / mobile.drawHeight).toBeCloseTo(16 / 9, 2);
  });

  it('maps normalized luminance across all four calibrated Pure ASCII palettes', () => {
    const field = new Float32Array([0, 0.25, 0.65, 1]);
    for (const paletteId of Object.keys(PURE_ASCII_PALETTES) as Array<
      keyof typeof PURE_ASCII_PALETTES
    >) {
      const grid = mapLuminanceFieldToPureAscii(field, 2, 2, paletteId, false);
      expect(grid.chars).toHaveLength(4);
      expect(grid.chars[0]).toBe(' ');
      expect(grid.paletteId).toBe(paletteId);
    }
  });

  it('preserves RGB color data through computePureColorField and mapLuminanceFieldToPureAscii', () => {
    const rgba = new Uint8ClampedArray([
      220, 120, 80, 255,
      60, 180, 210, 255,
      200, 150, 100, 255,
      90, 110, 230, 255,
    ]);
    const colorField = computePureColorField(
      rgba,
      2,
      2,
      2,
      2,
      { contrast: 1, brightness: 0, gamma: 1 },
      DEFAULT_PURE_ASCII_SETTINGS,
    );
    const grid = mapLuminanceFieldToPureAscii(
      colorField.field,
      2,
      2,
      'mixed',
      false,
      { r: colorField.r, g: colorField.g, b: colorField.b },
    );

    const warmExpected = gradeRgb(220, 120, 80, DEFAULT_COLOR_GRADING);
    const coolExpected = gradeRgb(60, 180, 210, DEFAULT_COLOR_GRADING);

    expect(grid.r[0]).toBe(warmExpected.r);
    expect(grid.g[0]).toBe(warmExpected.g);
    expect(grid.b[0]).toBe(warmExpected.b);
    expect(grid.r[0]).toBeGreaterThan(grid.g[0]);
    expect(grid.g[0]).toBeGreaterThan(grid.b[0]);

    expect(grid.r[1]).toBe(coolExpected.r);
    expect(grid.g[1]).toBe(coolExpected.g);
    expect(grid.b[1]).toBe(coolExpected.b);
    expect(grid.b[1]).toBeGreaterThan(grid.g[1]);
    expect(grid.g[1]).toBeGreaterThan(grid.r[1]);
  });

  it('deforms only eye/eyebrow luminance regions during pure-glyph facial animation', () => {
    const cols = 40;
    const rows = 20;
    const rgba = new Uint8ClampedArray(cols * rows * 4);
    for (let i = 0; i < cols * rows; i++) {
      const v = (i % cols) * 6;
      rgba[i * 4] = v;
      rgba[i * 4 + 1] = v;
      rgba[i * 4 + 2] = v;
      rgba[i * 4 + 3] = 255;
    }

    const baseField = computePureLuminanceField(
      rgba,
      cols,
      rows,
      cols,
      rows,
      { contrast: 1, brightness: 0, gamma: 1 },
      DEFAULT_PURE_ASCII_SETTINGS,
    );

    const analysis = buildManualCalibrationResult('photo-05', {
      leftEyeCenter: { x: 0.55, y: 0.42 },
      rightEyeCenter: { x: 0.45, y: 0.42 },
      eyeWidth: 0.08,
      eyeHeight: 0.05,
    });

    const deformed = deformLuminanceFieldForFace(
      baseField,
      cols,
      rows,
      analysis,
      { x: 0.8, y: 0, targetX: 0.8, targetY: 0, state: 'TRACKING' },
      { openness: 0.2, isBlinking: true, nextBlinkInMs: 3000 },
      { leftLift: 0.003, rightLift: 0.002, curve: 0.0012 },
      {
        showLandmarksOverlay: false,
        showEyeRegionOverlay: false,
        gazeEnabled: true,
        blinkEnabled: true,
        eyebrowEnabled: true,
        sensitivity: 1,
        maxDisplacement: 0.75,
      },
      1.3,
    );

    // Corner background pixel remains untouched
    expect(deformed[0]).toBe(baseField[0]);
    // Grid has valid length
    expect(deformed.length).toBe(baseField.length);
  });
});

