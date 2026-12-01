import type { PureAsciiSettings } from '../config/pureAscii';
import {
  DEFAULT_COLOR_GRADING,
  type ColorGradingSettings,
} from '../types/aurora';
import type { PortraitAsset } from '../types/experience';
import type {
  BlinkState,
  EyebrowState,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
} from '../types/facial';
import {
  computePureColorField,
  deformLuminanceFieldForFace,
  mapLuminanceFieldToPureAscii,
  type PureAsciiGrid,
  type PureColorField,
} from './pureAsciiEngine';

const MAX_LUMA_CACHE = 18;

/**
 * Manages cached pure RGB + luminance fields and regional pure-glyph facial animation
 * (gaze, blinking, eyebrows) without ever rendering source photographs.
 */
export class AsciiPortraitAnimator {
  private readonly colorCache = new Map<string, PureColorField>();
  private scratchCanvas: HTMLCanvasElement | null = null;

  public getOrComputeColorField(
    image: HTMLImageElement,
    portrait: PortraitAsset,
    cols: number,
    rows: number,
    settings: PureAsciiSettings,
    colorGrading: ColorGradingSettings = DEFAULT_COLOR_GRADING,
  ): PureColorField {
    const key = this.makeKey(portrait.id, cols, rows, settings, colorGrading);
    const cached = this.colorCache.get(key);
    if (cached) {
      return cached;
    }

    const sampleW = Math.min(image.naturalWidth || portrait.dimensions.width, cols * 2);
    const sampleH = Math.min(image.naturalHeight || portrait.dimensions.height, rows * 2);
    const rgba = this.extractRgba(image, sampleW, sampleH);
    if (!rgba) {
      throw new Error('Unable to sample portrait pixels for Pure ASCII.');
    }

    const colorField = computePureColorField(
      rgba,
      sampleW,
      sampleH,
      cols,
      rows,
      portrait.processing,
      settings,
      colorGrading,
    );

    if (this.colorCache.size >= MAX_LUMA_CACHE) {
      const oldest = this.colorCache.keys().next().value;
      if (oldest) this.colorCache.delete(oldest);
    }
    this.colorCache.set(key, colorField);
    return colorField;
  }

  public getOrComputeBaseField(
    image: HTMLImageElement,
    portrait: PortraitAsset,
    cols: number,
    rows: number,
    settings: PureAsciiSettings,
  ): Float32Array {
    return this.getOrComputeColorField(image, portrait, cols, rows, settings).field;
  }

  public buildAnimatedGrid(
    colorField: PureColorField,
    cols: number,
    rows: number,
    pureSettings: PureAsciiSettings,
    analysis: FaceAnalysisResult | null,
    gaze: GazeState,
    blink: BlinkState,
    eyebrow: EyebrowState,
    facialSettings: FacialCalibrationSettings,
    pureExpressionBoost = 1.25,
  ): PureAsciiGrid {
    const hasDeformation =
      Boolean(analysis?.leftEye || analysis?.rightEye) &&
      ((facialSettings.gazeEnabled &&
        (Math.abs(gaze.x) > 0.015 || Math.abs(gaze.y) > 0.015)) ||
        (facialSettings.blinkEnabled && blink.openness < 0.985) ||
        (facialSettings.eyebrowEnabled &&
          (Math.abs(eyebrow.leftLift) > 0.0002 ||
            Math.abs(eyebrow.rightLift) > 0.0002 ||
            Math.abs(eyebrow.curve) > 0.0002)));

    const field = hasDeformation
      ? deformLuminanceFieldForFace(
          colorField.field,
          cols,
          rows,
          analysis,
          gaze,
          blink,
          eyebrow,
          facialSettings,
          pureExpressionBoost,
        )
      : colorField.field;

    return mapLuminanceFieldToPureAscii(
      field,
      cols,
      rows,
      pureSettings.paletteId,
      pureSettings.dither,
      { r: colorField.r, g: colorField.g, b: colorField.b },
    );
  }

  public dispose(): void {
    this.colorCache.clear();
    this.scratchCanvas = null;
  }

  private extractRgba(
    image: HTMLImageElement,
    width: number,
    height: number,
  ): Uint8ClampedArray | null {
    if (typeof document === 'undefined') {
      return null;
    }
    if (!this.scratchCanvas) {
      this.scratchCanvas = document.createElement('canvas');
    }
    this.scratchCanvas.width = Math.max(1, width);
    this.scratchCanvas.height = Math.max(1, height);

    const ctx = this.scratchCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return null;
    }

    ctx.clearRect(0, 0, this.scratchCanvas.width, this.scratchCanvas.height);
    ctx.drawImage(image, 0, 0, this.scratchCanvas.width, this.scratchCanvas.height);
    return ctx.getImageData(0, 0, this.scratchCanvas.width, this.scratchCanvas.height).data;
  }

  private makeKey(
    portraitId: string,
    cols: number,
    rows: number,
    settings: PureAsciiSettings,
    colorGrading: ColorGradingSettings,
  ): string {
    return `${portraitId}:${cols}x${rows}:c${settings.contrast.toFixed(2)}:b${settings.brightness.toFixed(2)}:g${settings.gamma.toFixed(2)}:cg${colorGrading.brightness.toFixed(2)}_${colorGrading.saturation.toFixed(2)}_${colorGrading.vibrance.toFixed(2)}`;
  }
}
