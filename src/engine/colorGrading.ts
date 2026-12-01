import type { ColorGradingSettings } from '../types/aurora';

function clampByte(v: number): number {
  return v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
}

function softHighlightKnee(channel: number, intensity: number): number {
  const scaled = channel * Math.max(0.5, intensity);
  if (scaled <= 0.88) {
    return Math.max(0, scaled);
  }
  // Smooth asymptotic roll-off from 0.88 toward 1.0 so highlights stay bright without clipping
  const excess = scaled - 0.88;
  return 0.88 + (0.12 * excess) / (excess + 0.12);
}

/**
 * Applies single-pass natural colour grading (non-linear shadow lift, controlled
 * brightness/contrast, smooth highlight protection, skin-aware selective vibrance,
 * and saturation) while preserving natural skin tones and full highlight range.
 */
export function gradeRgb(
  rIn: number,
  gIn: number,
  bIn: number,
  settings: ColorGradingSettings,
): { readonly r: number; readonly g: number; readonly b: number } {
  let r = Math.min(1, Math.max(0, rIn / 255));
  let g = Math.min(1, Math.max(0, gIn / 255));
  let b = Math.min(1, Math.max(0, bIn / 255));

  // 1. Non-linear shadow lift: lifts dark shadows cleanly without washing out bright highlights
  const lift = Math.max(0, settings.shadowLift);
  if (lift > 0) {
    r += lift * (1 - r) * (1 - r);
    g += lift * (1 - g) * (1 - g);
    b += lift * (1 - b) * (1 - b);
  }

  // 2. Controlled brightness
  r += settings.brightness;
  g += settings.brightness;
  b += settings.brightness;

  // 3. Contrast around mid-gray
  r = (r - 0.5) * settings.contrast + 0.5;
  g = (g - 0.5) * settings.contrast + 0.5;
  b = (b - 0.5) * settings.contrast + 0.5;

  // 4. Highlight protection with full 0..1 headroom
  r = softHighlightKnee(r, settings.highlightIntensity);
  g = softHighlightKnee(g, settings.highlightIntensity);
  b = softHighlightKnee(b, settings.highlightIntensity);

  // 5. Skin-aware selective vibrance + saturation
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const currentSat = maxC - minC;
  // Detect warm skin-tone region (R > G > B) and moderate vibrance slightly to avoid orange cast
  const isWarmSkin = r > g && g > b && maxC > 0.25 && (r - b) < 0.45;
  const vibranceScale = isWarmSkin ? 0.55 : 1.0;
  const vibranceBoost = settings.vibrance * vibranceScale * (1 - currentSat);
  const totalSat = Math.max(0.2, settings.saturation + vibranceBoost);

  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  r = luma + (r - luma) * totalSat;
  g = luma + (g - luma) * totalSat;
  b = luma + (b - luma) * totalSat;

  return {
    r: clampByte(r * 255),
    g: clampByte(g * 255),
    b: clampByte(b * 255),
  };
}

/**
 * Single-pass RGBA grading helper that preserves the original alpha channel unchanged.
 */
export function gradeRgba(
  rIn: number,
  gIn: number,
  bIn: number,
  aIn: number,
  settings: ColorGradingSettings,
): { readonly r: number; readonly g: number; readonly b: number; readonly a: number } {
  const rgb = gradeRgb(rIn, gIn, bIn, settings);
  return { r: rgb.r, g: rgb.g, b: rgb.b, a: clampByte(aIn) };
}
