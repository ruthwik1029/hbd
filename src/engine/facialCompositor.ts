import type {
  BlinkState,
  EyebrowGeometry,
  EyebrowState,
  EyeGeometry,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
  NormalizedPoint2D,
} from '../types/facial';
import { clampGazeDisplacement } from './faceGeometry';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Composites localized iris gaze via bilinear inverse-warp displacement,
 * skin-textured curved eyelid blinking, and subtle eyebrow lift onto an
 * offscreen canvas using the original photograph's own pixel data.
 */
export class FacialCompositor {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private sourceCache = new WeakMap<
    HTMLImageElement,
    { width: number; height: number; data: Uint8ClampedArray }
  >();

  public compose(
    image: HTMLImageElement,
    analysis: FaceAnalysisResult | null,
    gaze: GazeState,
    blink: BlinkState,
    eyebrow: EyebrowState,
    settings: FacialCalibrationSettings,
  ): HTMLCanvasElement | null {
    if (typeof document === 'undefined' || !image.naturalWidth || !image.naturalHeight) {
      return null;
    }

    const w = image.naturalWidth;
    const h = image.naturalHeight;

    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    }

    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    const ctx = this.ctx;
    if (!ctx) {
      return null;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(image, 0, 0, w, h);

    if (!analysis || (!analysis.leftEye && !analysis.rightEye)) {
      return this.canvas;
    }

    const hasGaze =
      settings.gazeEnabled &&
      (Math.abs(gaze.x) > 0.005 || Math.abs(gaze.y) > 0.005);
    const hasBlink = settings.blinkEnabled && blink.openness < 0.992;
    const hasBrow =
      settings.eyebrowEnabled &&
      (Math.abs(eyebrow.leftLift) > 0.0001 ||
        Math.abs(eyebrow.rightLift) > 0.0001 ||
        Math.abs(eyebrow.curve) > 0.0001);

    if (!hasGaze && !hasBlink && !hasBrow) {
      return this.canvas;
    }

    const srcPixels = this.getSourcePixels(ctx, image, w, h);

    if (analysis.leftEye) {
      this.compositeEye(
        ctx,
        image,
        srcPixels,
        w,
        h,
        analysis.leftEye,
        hasGaze ? gaze : { x: 0, y: 0, targetX: 0, targetY: 0, state: gaze.state },
        hasBlink ? blink.openness : 1,
        settings.maxDisplacement,
      );
    }

    if (analysis.rightEye) {
      this.compositeEye(
        ctx,
        image,
        srcPixels,
        w,
        h,
        analysis.rightEye,
        hasGaze ? gaze : { x: 0, y: 0, targetX: 0, targetY: 0, state: gaze.state },
        hasBlink ? blink.openness : 1,
        settings.maxDisplacement,
      );
    }

    if (hasBrow) {
      if (analysis.leftEyebrow) {
        this.compositeEyebrow(
          ctx,
          image,
          w,
          h,
          analysis.leftEyebrow,
          eyebrow.leftLift,
          eyebrow.curve,
        );
      }
      if (analysis.rightEyebrow) {
        this.compositeEyebrow(
          ctx,
          image,
          w,
          h,
          analysis.rightEyebrow,
          eyebrow.rightLift,
          eyebrow.curve,
        );
      }
    }

    return this.canvas;
  }

  public dispose(): void {
    this.canvas = null;
    this.ctx = null;
  }

  private getSourcePixels(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    w: number,
    h: number,
  ): Uint8ClampedArray | null {
    const cached = this.sourceCache.get(image);
    if (cached && cached.width === w && cached.height === h) {
      return cached.data;
    }
    try {
      const data = ctx.getImageData(0, 0, w, h).data;
      this.sourceCache.set(image, { width: w, height: h, data });
      return data;
    } catch {
      return null;
    }
  }

  private compositeEye(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    srcPixels: Uint8ClampedArray | null,
    w: number,
    h: number,
    eye: EyeGeometry,
    gaze: GazeState,
    openness: number,
    maxDisplacement: number,
  ): void {
    const { dx, dy } = clampGazeDisplacement(gaze.x, gaze.y, eye, maxDisplacement);
    const shiftX = dx * w;
    const shiftY = dy * h;

    ctx.save();
    this.tracePolygon(ctx, eye.contour, w, h);
    ctx.clip();

    // 1. Bilinear inverse-warp of the iris & surrounding sclera inside the eye contour
    if (srcPixels && (Math.abs(shiftX) > 0.1 || Math.abs(shiftY) > 0.1)) {
      const minX = Math.max(0, Math.floor(eye.bounds.minX * w) - 1);
      const minY = Math.max(0, Math.floor(eye.bounds.minY * h) - 1);
      const maxX = Math.min(w - 1, Math.ceil(eye.bounds.maxX * w) + 1);
      const maxY = Math.min(h - 1, Math.ceil(eye.bounds.maxY * h) + 1);
      const boxW = maxX - minX + 1;
      const boxH = maxY - minY + 1;

      if (boxW > 2 && boxH > 2) {
        const irisCx = eye.irisCenter.x * w + shiftX;
        const irisCy = eye.irisCenter.y * h + shiftY;
        const irisR = Math.max(2, eye.irisRadius * w);
        const outerR = irisR * 1.55;
        const innerR = irisR * 0.85;

        const outImg = ctx.getImageData(minX, minY, boxW, boxH);
        const outData = outImg.data;

        for (let py = 0; py < boxH; py++) {
          const gy = minY + py;
          for (let px = 0; px < boxW; px++) {
            const gx = minX + px;
            const dist = Math.hypot(gx - irisCx, gy - irisCy);
            if (dist >= outerR) {
              continue;
            }
            const weight = 1 - smoothstep(innerR, outerR, dist);
            if (weight <= 0.001) {
              continue;
            }

            const sx = Math.min(w - 1.001, Math.max(0, gx - shiftX * weight));
            const sy = Math.min(h - 1.001, Math.max(0, gy - shiftY * weight));

            const x0 = Math.floor(sx);
            const y0 = Math.floor(sy);
            const fx = sx - x0;
            const fy = sy - y0;

            const i00 = (y0 * w + x0) * 4;
            const i10 = (y0 * w + (x0 + 1)) * 4;
            const i01 = ((y0 + 1) * w + x0) * 4;
            const i11 = ((y0 + 1) * w + (x0 + 1)) * 4;

            const dstIdx = (py * boxW + px) * 4;
            for (let c = 0; c < 3; c++) {
              const top = srcPixels[i00 + c] * (1 - fx) + srcPixels[i10 + c] * fx;
              const bot = srcPixels[i01 + c] * (1 - fx) + srcPixels[i11 + c] * fx;
              outData[dstIdx + c] = Math.round(top * (1 - fy) + bot * fy);
            }
          }
        }
        ctx.putImageData(outImg, minX, minY);
      }
    }

    // 2. Skin-textured curved upper-eyelid drape during blinking
    if (openness < 0.992) {
      const closure = 1 - Math.min(1, Math.max(0, openness));
      const minX = eye.bounds.minX * w - 2;
      const maxX = eye.bounds.maxX * w + 2;
      const minY = eye.bounds.minY * h - 2;
      const eyeW = maxX - minX;
      const eyeH = eye.bounds.height * h + 4;
      const lidBottomY = minY + eyeH * closure;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(minX, minY);
      ctx.lineTo(maxX, minY);
      ctx.lineTo(maxX, lidBottomY - eyeH * 0.1 * (1 - closure));
      ctx.quadraticCurveTo(
        (minX + maxX) * 0.5,
        lidBottomY + eyeH * 0.16 * (1 - closure * 0.35),
        minX,
        lidBottomY - eyeH * 0.1 * (1 - closure),
      );
      ctx.closePath();
      ctx.clip();

      // Sample real upper-eyelid skin strip from just above the eye contour
      const srcStripY = Math.max(0, minY - eyeH * 0.65);
      const srcStripH = Math.max(2, eyeH * 0.55);
      ctx.drawImage(
        image,
        Math.max(0, minX),
        srcStripY,
        Math.min(w - Math.max(0, minX), eyeW),
        srcStripH,
        minX,
        minY,
        eyeW,
        Math.max(2, lidBottomY - minY + eyeH * 0.2),
      );

      // Subtle warm shadow fold near lash line
      ctx.fillStyle = `rgba(18, 16, 15, ${(0.18 + closure * 0.14).toFixed(3)})`;
      ctx.fillRect(minX, minY, eyeW, eyeH + 4);
      ctx.restore();

      // Soft upper lash line along the closing eyelid margin
      ctx.strokeStyle = 'rgba(14, 12, 11, 0.78)';
      ctx.lineWidth = Math.max(1.2, eyeH * 0.085);
      ctx.beginPath();
      ctx.moveTo(minX, lidBottomY - eyeH * 0.1 * (1 - closure));
      ctx.quadraticCurveTo(
        (minX + maxX) * 0.5,
        lidBottomY + eyeH * 0.16 * (1 - closure * 0.35),
        maxX,
        lidBottomY - eyeH * 0.1 * (1 - closure),
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  private compositeEyebrow(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    w: number,
    h: number,
    brow: EyebrowGeometry,
    liftNorm: number,
    curveNorm = 0,
  ): void {
    const padX = brow.bounds.width * w * 0.12;
    const padY = brow.bounds.height * h * 0.45;
    const sx = Math.max(0, brow.bounds.minX * w - padX);
    const sy = Math.max(0, brow.bounds.minY * h - padY);
    const sw = Math.min(w - sx, brow.bounds.width * w + padX * 2);
    const sh = Math.min(h - sy, brow.bounds.height * h + padY * 2);

    if (sw <= 3 || sh <= 2 || (Math.abs(liftNorm) < 0.0001 && Math.abs(curveNorm) < 0.0001)) {
      return;
    }

    // 3-band curved arch deformation: inner, peak arch, outer tail
    const bands = 3;
    const bandW = sw / bands;
    for (let b = 0; b < bands; b++) {
      const archWeight = b === 1 ? 1.25 : 0.72;
      const dy = -(liftNorm + curveNorm * archWeight) * h;
      if (Math.abs(dy) < 0.1) continue;

      const bx = sx + b * bandW;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(
        bx + bandW * 0.5,
        sy + sh * 0.5 + dy,
        bandW * 0.62,
        sh * 0.46,
        0,
        0,
        Math.PI * 2,
      );
      ctx.clip();
      ctx.drawImage(image, bx, sy, bandW, sh, bx, sy + dy, bandW, sh);
      ctx.restore();
    }
  }

  private tracePolygon(
    ctx: CanvasRenderingContext2D,
    points: readonly NormalizedPoint2D[],
    w: number,
    h: number,
  ): void {
    if (points.length === 0) {
      return;
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x * w, points[0].y * h);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x * w, points[i].y * h);
    }
    ctx.closePath();
  }
}
