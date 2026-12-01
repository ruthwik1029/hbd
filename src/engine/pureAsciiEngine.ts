import { MONOSPACE_CHAR_ASPECT } from '../config/ascii';
import {
  PURE_ASCII_PALETTES,
  PURE_ASCII_QUALITY_PRESETS,
  type PureAsciiSettings,
} from '../config/pureAscii';
import {
  DEFAULT_COLOR_GRADING,
  type ColorGradingSettings,
} from '../types/aurora';
import type {
  AsciiQualityPreset,
  PortraitProcessingProfile,
  PureAsciiPaletteId,
} from '../types/experience';
import type {
  BlinkState,
  EyebrowState,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
} from '../types/facial';
import {
  adjustLuminance,
  enhanceFacialDetail,
  mapLuminanceToChar,
  normalizeLuminanceRange,
  rgbToLuminance,
  type GridGeometry,
} from './asciiEngine';
import { gradeRgb } from './colorGrading';
import { clampGazeDisplacement } from './faceGeometry';

export interface PureAsciiGrid {
  readonly cols: number;
  readonly rows: number;
  readonly chars: string;
  readonly luma: Uint8Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly paletteId: PureAsciiPaletteId;
}

export interface PureColorField {
  readonly field: Float32Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
}

const BAYER_4X4 = [
  -0.46875, 0.03125, -0.34375, 0.15625,
  0.28125, -0.21875, 0.40625, -0.09375,
  -0.28125, 0.21875, -0.40625, 0.09375,
  0.46875, -0.03125, 0.34375, -0.15625,
] as const;

export function computePureAsciiGeometry(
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

  const preset = PURE_ASCII_QUALITY_PRESETS[quality];
  const targetCols = isMobile ? preset.mobileCols : preset.desktopCols;
  const maxColsByCell = Math.max(32, Math.floor(drawWidth / preset.minCellPx));
  const cols = Math.min(targetCols, maxColsByCell);

  const cellWidth = drawWidth / cols;
  const cellHeight = cellWidth / charAspect;
  const rows = Math.max(16, Math.round(drawHeight / cellHeight));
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
 * Extracts and calibrates a normalized luminance field [0..1] from RGBA pixel data.
 * Uses area-averaged sampling, tonal normalization, and local facial-detail enhancement.
 */
export function computePureColorField(
  rgba: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  cols: number,
  rows: number,
  portraitProfile: PortraitProcessingProfile,
  settings: PureAsciiSettings,
  colorGrading: ColorGradingSettings = DEFAULT_COLOR_GRADING,
): PureColorField {
  const combinedProfile: PortraitProcessingProfile = {
    contrast: portraitProfile.contrast * settings.contrast,
    brightness: portraitProfile.brightness + settings.brightness,
    gamma: portraitProfile.gamma * settings.gamma,
  };

  const totalCells = cols * rows;
  const field = new Float32Array(totalCells);
  const rOut = new Uint8Array(totalCells);
  const gOut = new Uint8Array(totalCells);
  const bOut = new Uint8Array(totalCells);
  const cellSrcW = srcWidth / cols;
  const cellSrcH = srcHeight / rows;

  for (let row = 0; row < rows; row++) {
    const yStart = Math.floor(row * cellSrcH);
    const yEnd = Math.min(srcHeight, Math.max(yStart + 1, Math.floor((row + 1) * cellSrcH)));

    for (let col = 0; col < cols; col++) {
      const xStart = Math.floor(col * cellSrcW);
      const xEnd = Math.min(srcWidth, Math.max(xStart + 1, Math.floor((col + 1) * cellSrcW)));

      let lumaSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (let y = yStart; y < yEnd; y++) {
        const rowOffset = y * srcWidth;
        for (let x = xStart; x < xEnd; x++) {
          const idx = (rowOffset + x) * 4;
          const r = rgba[idx];
          const g = rgba[idx + 1];
          const b = rgba[idx + 2];
          rSum += r;
          gSum += g;
          bSum += b;
          lumaSum += rgbToLuminance(r, g, b);
          count++;
        }
      }

      const cellIdx = row * cols + col;
      field[cellIdx] = adjustLuminance(count > 0 ? lumaSum / count : 0, combinedProfile);
      if (count > 0) {
        const graded = gradeRgb(rSum / count, gSum / count, bSum / count, colorGrading);
        rOut[cellIdx] = graded.r;
        gOut[cellIdx] = graded.g;
        bOut[cellIdx] = graded.b;
      }
    }
  }

  normalizeLuminanceRange(field);
  return {
    field: enhanceFacialDetail(field, cols, rows, 0.52),
    r: rOut,
    g: gOut,
    b: bOut,
  };
}

export function computePureLuminanceField(
  rgba: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  cols: number,
  rows: number,
  portraitProfile: PortraitProcessingProfile,
  settings: PureAsciiSettings,
): Float32Array {
  return computePureColorField(
    rgba,
    srcWidth,
    srcHeight,
    cols,
    rows,
    portraitProfile,
    settings,
  ).field;
}

/**
 * Applies localized gaze, blinking, and eyebrow deformation directly in
 * pure luminance space (affecting only eye & eyebrow grid cells) so PURE ASCII
 * never requires photographic pixels in its final output.
 */
export function deformLuminanceFieldForFace(
  baseField: Float32Array,
  cols: number,
  rows: number,
  analysis: FaceAnalysisResult | null,
  gaze: GazeState,
  blink: BlinkState,
  eyebrow: EyebrowState,
  settings: FacialCalibrationSettings,
  pureExpressionBoost = 1.25,
): Float32Array {
  const out = new Float32Array(baseField);
  if (!analysis || (!analysis.leftEye && !analysis.rightEye)) {
    return out;
  }

  const eyes = [analysis.leftEye, analysis.rightEye].filter(
    (e): e is NonNullable<typeof e> => Boolean(e),
  );

  for (const eye of eyes) {
    const minC = Math.max(0, Math.floor(eye.bounds.minX * cols) - 1);
    const maxC = Math.min(cols - 1, Math.ceil(eye.bounds.maxX * cols) + 1);
    const minR = Math.max(0, Math.floor(eye.bounds.minY * rows) - 1);
    const maxR = Math.min(rows - 1, Math.ceil(eye.bounds.maxY * rows) + 1);

    if (settings.gazeEnabled && (Math.abs(gaze.x) > 0.015 || Math.abs(gaze.y) > 0.015)) {
      const { dx, dy } = clampGazeDisplacement(
        gaze.x,
        gaze.y,
        eye,
        settings.maxDisplacement,
      );
      const shiftC = dx * cols;
      const shiftR = dy * rows;

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const srcC = Math.min(cols - 1, Math.max(0, Math.round(c - shiftC)));
          const srcR = Math.min(rows - 1, Math.max(0, Math.round(r - shiftR)));
          out[r * cols + c] = baseField[srcR * cols + srcC];
        }
      }
    }

    if (settings.blinkEnabled && blink.openness < 0.985) {
      const closure = 1 - Math.min(1, Math.max(0, blink.openness));
      const lidRow = minR + (maxR - minR) * closure;
      const sampleRow = Math.max(0, minR - 1);

      for (let r = minR; r <= maxR; r++) {
        if (r <= lidRow) {
          for (let c = minC; c <= maxC; c++) {
            const lidSkin = baseField[sampleRow * cols + c] * 0.78;
            out[r * cols + c] = Math.abs(r - lidRow) < 0.85 ? lidSkin * 0.45 : lidSkin;
          }
        }
      }
    }
  }

  if (settings.eyebrowEnabled) {
    const brows = [
      { geom: analysis.leftEyebrow, lift: eyebrow.leftLift },
      { geom: analysis.rightEyebrow, lift: eyebrow.rightLift },
    ];
    for (const { geom, lift } of brows) {
      if (!geom) continue;
      const totalShift = (lift + eyebrow.curve * 0.8) * pureExpressionBoost;
      const shiftR = Math.round(totalShift * rows * 1.6);
      if (shiftR === 0) continue;
      const minC = Math.max(0, Math.floor(geom.bounds.minX * cols));
      const maxC = Math.min(cols - 1, Math.ceil(geom.bounds.maxX * cols));
      const minR = Math.max(1, Math.floor(geom.bounds.minY * rows));
      const maxR = Math.min(rows - 2, Math.ceil(geom.bounds.maxY * rows));

      for (let r = minR; r <= maxR; r++) {
        const dstR = Math.min(rows - 1, Math.max(0, r - shiftR));
        for (let c = minC; c <= maxC; c++) {
          out[dstR * cols + c] = baseField[r * cols + c];
        }
      }
    }
  }

  return out;
}

/**
 * Maps a luminance field to characters using both local brightness (with 4x4 Bayer dithering)
 * and local Sobel gradient magnitude/direction to preserve fine hair strands, eyelashes,
 * and facial contours without flat repeated-character blocks.
 */
export function mapLuminanceFieldToPureAscii(
  field: Float32Array,
  cols: number,
  rows: number,
  paletteId: PureAsciiPaletteId,
  dither: boolean,
  rgb?: { readonly r: Uint8Array; readonly g: Uint8Array; readonly b: Uint8Array },
): PureAsciiGrid {
  const palette = PURE_ASCII_PALETTES[paletteId];
  const ramp = palette.ramp;
  const edgeGlyphs = palette.edgeGlyphs;
  const totalCells = cols * rows;
  const lumaOut = new Uint8Array(totalCells);
  const rOut = new Uint8Array(totalCells);
  const gOut = new Uint8Array(totalCells);
  const bOut = new Uint8Array(totalCells);
  const chars = new Array<string>(totalCells);
  const ditherScale = dither ? 0.9 / Math.max(1, ramp.length - 1) : 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const base = field[idx];
      const lumByte = Math.round(base * 255);
      lumaOut[idx] = lumByte;
      rOut[idx] = rgb ? rgb.r[idx] : lumByte;
      gOut[idx] = rgb ? rgb.g[idx] : lumByte;
      bOut[idx] = rgb ? rgb.b[idx] : lumByte;

      if (base < 0.025) {
        chars[idx] = ' ';
        continue;
      }

      // Check local gradient for structural contour glyphs on mid-tone edges
      if (
        edgeGlyphs &&
        edgeGlyphs.length >= 4 &&
        row > 0 &&
        row < rows - 1 &&
        col > 0 &&
        col < cols - 1 &&
        base > 0.14 &&
        base < 0.72
      ) {
        const gx = field[idx + 1] - field[idx - 1];
        const gy = field[idx + cols] - field[idx - cols];
        const mag = Math.hypot(gx, gy);
        if (mag > 0.24) {
          const absX = Math.abs(gx);
          const absY = Math.abs(gy);
          if (absY > absX * 1.8) {
            chars[idx] = edgeGlyphs[3 % edgeGlyphs.length]; // horizontal edge '-' / '_'
          } else if (absX > absY * 1.8) {
            chars[idx] = edgeGlyphs[2 % edgeGlyphs.length]; // vertical edge '|'
          } else if (gx * gy > 0) {
            chars[idx] = edgeGlyphs[0]; // '/'
          } else {
            chars[idx] = edgeGlyphs[1 % edgeGlyphs.length]; // '\'
          }
          continue;
        }
      }

      const bayer = dither ? BAYER_4X4[(row & 3) * 4 + (col & 3)] * ditherScale : 0;
      chars[idx] = mapLuminanceToChar(base + bayer, ramp);
    }
  }

  return {
    cols,
    rows,
    chars: chars.join(''),
    luma: lumaOut,
    r: rOut,
    g: gOut,
    b: bOut,
    paletteId,
  };
}
