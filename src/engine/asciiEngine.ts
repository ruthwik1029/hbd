import {
  ASCII_PALETTES,
  ASCII_QUALITY_PRESETS,
  MONOSPACE_CHAR_ASPECT,
} from '../config/ascii';
import { DEFAULT_COLOR_GRADING } from '../types/aurora';
import type {
  AsciiGrid,
  AsciiPaletteId,
  AsciiQualityPreset,
  PortraitProcessingProfile,
} from '../types/experience';
import { gradeRgb } from './colorGrading';

export interface GridGeometry {
  readonly cols: number;
  readonly rows: number;
  readonly cellWidth: number;
  readonly cellHeight: number;
  readonly drawWidth: number;
  readonly drawHeight: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export interface AsciiSamplingOptions {
  readonly enhanceDetail?: boolean;
  readonly dither?: boolean;
}

/**
 * 4x4 Bayer ordered dither matrix normalized to [-0.5, 0.5]
 * to eliminate flat character banding across smooth skin tones.
 */
const BAYER_4X4 = [
  -0.46875, 0.03125, -0.34375, 0.15625,
  0.28125, -0.21875, 0.40625, -0.09375,
  -0.28125, 0.21875, -0.40625, 0.09375,
  0.46875, -0.03125, 0.34375, -0.15625,
] as const;

/**
 * Computes aspect-preserving character grid geometry for a portrait inside a viewport.
 * Accounts for monospace character cell aspect ratio (~0.56) so facial proportions
 * remain undistorted across desktop and mobile viewports.
 */
export function computeGridGeometry(
  viewWidth: number,
  viewHeight: number,
  imgWidth: number,
  imgHeight: number,
  quality: AsciiQualityPreset,
  isMobile: boolean,
  charAspect = MONOSPACE_CHAR_ASPECT,
): GridGeometry {
  const safeViewW = Math.max(1, viewWidth);
  const safeViewH = Math.max(1, viewHeight);
  const safeImgW = Math.max(1, imgWidth);
  const safeImgH = Math.max(1, imgHeight);

  const imgAspect = safeImgW / safeImgH;
  const viewAspect = safeViewW / safeViewH;

  let drawWidth: number;
  let drawHeight: number;
  if (viewAspect > imgAspect) {
    drawHeight = safeViewH;
    drawWidth = drawHeight * imgAspect;
  } else {
    drawWidth = safeViewW;
    drawHeight = drawWidth / imgAspect;
  }

  const preset = ASCII_QUALITY_PRESETS[quality];
  const targetCols = isMobile ? preset.mobileCols : preset.desktopCols;
  const maxColsByCell = Math.max(24, Math.floor(drawWidth / preset.minCellPx));
  const cols = Math.min(targetCols, maxColsByCell);

  const cellWidth = drawWidth / cols;
  const cellHeight = cellWidth / charAspect;
  const rows = Math.max(12, Math.round(drawHeight / cellHeight));
  const adjustedCellHeight = drawHeight / rows;

  return {
    cols,
    rows,
    cellWidth,
    cellHeight: adjustedCellHeight,
    drawWidth,
    drawHeight,
    offsetX: (safeViewW - drawWidth) / 2,
    offsetY: (safeViewH - drawHeight) / 2,
  };
}

/**
 * Converts sRGB channels (0..255) to perceptual luminance (0..1) using ITU-R BT.709.
 */
export function rgbToLuminance(r: number, g: number, b: number): number {
  return Math.min(1, Math.max(0, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255));
}

/**
 * Applies gamma, contrast, background noise gate, and soft highlight roll-off
 * to preserve both shadow structure and subtle facial skin gradations.
 */
export function adjustLuminance(
  luma: number,
  profile: PortraitProcessingProfile,
): number {
  const clamped = Math.min(1, Math.max(0, luma));
  // Suppress only near-zero sensor black while preserving dark hair and clothing detail
  if (clamped < 0.015) {
    return 0;
  }
  const gammaCorrected = Math.pow(clamped, profile.gamma);
  const contrasted = (gammaCorrected - 0.5) * profile.contrast + 0.5 + profile.brightness;
  if (contrasted > 0.88) {
    const excess = contrasted - 0.88;
    return Math.min(0.98, 0.88 + excess * 0.55);
  }
  return Math.min(1, Math.max(0, contrasted));
}

/**
 * Stretches luminance across the observed [p03, p97] tonal range so low-key
 * or high-key photographs utilize the full character ramp without clipping.
 */
export function normalizeLuminanceRange(field: Float32Array): void {
  const len = field.length;
  if (len < 4) {
    return;
  }

  const histogram = new Uint32Array(256);
  for (let i = 0; i < len; i++) {
    const bin = Math.min(255, Math.max(0, Math.round(field[i] * 255)));
    histogram[bin]++;
  }

  const lowTarget = Math.max(1, Math.floor(len * 0.03));
  const highTarget = Math.max(lowTarget, Math.floor(len * 0.97));

  let acc = 0;
  let minBin = 0;
  for (let b = 0; b < 256; b++) {
    acc += histogram[b];
    if (acc >= lowTarget) {
      minBin = b;
      break;
    }
  }

  acc = 0;
  let maxBin = 255;
  for (let b = 0; b < 256; b++) {
    acc += histogram[b];
    if (acc >= highTarget) {
      maxBin = b;
      break;
    }
  }

  const minVal = minBin / 255;
  const maxVal = maxBin / 255;
  const span = maxVal - minVal;
  if (span < 0.12) {
    return;
  }

  for (let i = 0; i < len; i++) {
    const stretched = (field[i] - minVal) / span;
    field[i] = Math.min(1, Math.max(0, stretched));
  }
}

/**
 * Applies a subtle 3x3 local contrast / unsharp pass on the luminance field
 * to sharpen eyes, eyelashes, eyebrows, nose contour, and lips without altering proportions.
 */
export function enhanceFacialDetail(
  field: Float32Array,
  cols: number,
  rows: number,
  amount = 0.42,
): Float32Array {
  if (cols < 3 || rows < 3) {
    return field;
  }

  const out = new Float32Array(field.length);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) {
        out[idx] = field[idx];
        continue;
      }

      const center = field[idx];
      const neighbors =
        (field[idx - 1] +
          field[idx + 1] +
          field[idx - cols] +
          field[idx + cols]) *
        0.25;
      const sharpened = center + (center - neighbors) * amount;
      out[idx] = Math.min(1, Math.max(0, sharpened));
    }
  }
  return out;
}

/**
 * Maps a normalized luminance value (0..1) to a character from the calibrated palette ramp.
 */
export function mapLuminanceToChar(luma: number, ramp: string): string {
  if (ramp.length === 0) {
    return ' ';
  }
  const clamped = Math.min(1, Math.max(0, luma));
  const index = Math.min(ramp.length - 1, Math.floor(clamped * (ramp.length - 1) + 0.5));
  return ramp[index];
}

/**
 * Samples an RGBA pixel buffer into an ASCII grid using area averaging,
 * tonal range normalization, optional local detail enhancement, and 4x4 Bayer dithering.
 */
export function sampleRgbaToAsciiGrid(
  rgba: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  cols: number,
  rows: number,
  paletteId: AsciiPaletteId,
  profile: PortraitProcessingProfile,
  options: AsciiSamplingOptions = {},
): AsciiGrid {
  const { enhanceDetail = true, dither = true } = options;
  const ramp = ASCII_PALETTES[paletteId].ramp;
  const totalCells = cols * rows;
  const rawField = new Float32Array(totalCells);

  const cellSrcW = srcWidth / cols;
  const cellSrcH = srcHeight / rows;

  for (let row = 0; row < rows; row++) {
    const yStart = Math.floor(row * cellSrcH);
    const yEnd = Math.min(srcHeight, Math.max(yStart + 1, Math.floor((row + 1) * cellSrcH)));

    for (let col = 0; col < cols; col++) {
      const xStart = Math.floor(col * cellSrcW);
      const xEnd = Math.min(srcWidth, Math.max(xStart + 1, Math.floor((col + 1) * cellSrcW)));

      let lumaSum = 0;
      let sampleCount = 0;

      for (let y = yStart; y < yEnd; y++) {
        const rowOffset = y * srcWidth;
        for (let x = xStart; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          lumaSum += rgbToLuminance(rgba[idx], rgba[idx + 1], rgba[idx + 2]);
          sampleCount++;
        }
      }

      const avgLuma = sampleCount > 0 ? lumaSum / sampleCount : 0;
      rawField[row * cols + col] = adjustLuminance(avgLuma, profile);
    }
  }

  normalizeLuminanceRange(rawField);
  const finalField = enhanceDetail
    ? enhanceFacialDetail(rawField, cols, rows, 0.42)
    : rawField;

  const lumaOut = new Uint8Array(totalCells);
  const rOut = new Uint8Array(totalCells);
  const gOut = new Uint8Array(totalCells);
  const bOut = new Uint8Array(totalCells);
  const charList = new Array<string>(totalCells);
  const ditherScale = dither ? 0.85 / Math.max(1, ramp.length - 1) : 0;

  // Also sample average RGB per cell for colour-preserving ASCII
  const rawR = new Uint8Array(totalCells);
  const rawG = new Uint8Array(totalCells);
  const rawB = new Uint8Array(totalCells);
  for (let row = 0; row < rows; row++) {
    const yStart = Math.floor(row * cellSrcH);
    const yEnd = Math.min(srcHeight, Math.max(yStart + 1, Math.floor((row + 1) * cellSrcH)));
    for (let col = 0; col < cols; col++) {
      const xStart = Math.floor(col * cellSrcW);
      const xEnd = Math.min(srcWidth, Math.max(xStart + 1, Math.floor((col + 1) * cellSrcW)));
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;
      for (let y = yStart; y < yEnd; y++) {
        const rowOffset = y * srcWidth;
        for (let x = xStart; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          rSum += rgba[idx];
          gSum += rgba[idx + 1];
          bSum += rgba[idx + 2];
          count++;
        }
      }
      const cellIdx = row * cols + col;
      if (count > 0) {
        const graded = gradeRgb(rSum / count, gSum / count, bSum / count, DEFAULT_COLOR_GRADING);
        rawR[cellIdx] = graded.r;
        rawG[cellIdx] = graded.g;
        rawB[cellIdx] = graded.b;
      }
    }
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellIndex = row * cols + col;
      const baseLuma = finalField[cellIndex];
      lumaOut[cellIndex] = Math.round(baseLuma * 255);
      rOut[cellIndex] = rawR[cellIndex];
      gOut[cellIndex] = rawG[cellIndex];
      bOut[cellIndex] = rawB[cellIndex];

      if (baseLuma < 0.03) {
        charList[cellIndex] = ' ';
        continue;
      }

      const bayerOffset = dither
        ? BAYER_4X4[(row & 3) * 4 + (col & 3)] * ditherScale
        : 0;
      charList[cellIndex] = mapLuminanceToChar(baseLuma + bayerOffset, ramp);
    }
  }

  return {
    cols,
    rows,
    chars: charList.join(''),
    luma: lumaOut,
    r: rOut,
    g: gOut,
    b: bOut,
    paletteId,
  };
}

export interface AsciiWorkerRequest {
  readonly requestId: number;
  readonly rgbaBuffer: ArrayBuffer;
  readonly srcWidth: number;
  readonly srcHeight: number;
  readonly cols: number;
  readonly rows: number;
  readonly paletteId: AsciiPaletteId;
  readonly profile: PortraitProcessingProfile;
  readonly enhanceDetail: boolean;
}

export interface AsciiWorkerResponse {
  readonly requestId: number;
  readonly grid: AsciiGrid;
}
