import type { PortraitId } from '../types/experience';
import type {
  EyebrowGeometry,
  EyeGeometry,
  FaceAnalysisResult,
  HeadPoseEstimate,
  ManualEyeCalibrationInput,
  NormalizedBounds,
  NormalizedPoint2D,
} from '../types/facial';

/**
 * Standard MediaPipe 478-point Face Landmarker indices.
 * Note: "left" / "right" follow anatomical subject perspective.
 */
export const LEFT_EYE_CONTOUR_INDICES = [
  362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398,
] as const;

export const RIGHT_EYE_CONTOUR_INDICES = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246,
] as const;

export const LEFT_IRIS_CENTER_INDEX = 473;
export const LEFT_IRIS_RING_INDICES = [474, 475, 476, 477] as const;

export const RIGHT_IRIS_CENTER_INDEX = 468;
export const RIGHT_IRIS_RING_INDICES = [469, 470, 471, 472] as const;

export const LEFT_EYEBROW_INDICES = [
  276, 283, 282, 295, 285, 300, 293, 334, 296, 336,
] as const;

export const RIGHT_EYEBROW_INDICES = [
  46, 53, 52, 65, 55, 70, 63, 105, 66, 107,
] as const;

export function clampNormalizedPoint(point: NormalizedPoint2D): NormalizedPoint2D {
  return {
    x: Math.min(1, Math.max(0, point.x)),
    y: Math.min(1, Math.max(0, point.y)),
    z: point.z,
  };
}

export function computeBounds(points: readonly NormalizedPoint2D[]): NormalizedBounds {
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;

  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const width = Math.max(0.0001, maxX - minX);
  const height = Math.max(0.0001, maxY - minY);

  return {
    minX,
    maxX,
    minY,
    maxY,
    width,
    height,
    centerX: (minX + maxX) * 0.5,
    centerY: (minY + maxY) * 0.5,
  };
}

export function extractEyeGeometry(
  landmarks: readonly NormalizedPoint2D[],
  contourIndices: readonly number[],
  irisCenterIndex: number,
  irisRingIndices: readonly number[],
): EyeGeometry | null {
  if (landmarks.length < 468) {
    return null;
  }

  const contour = contourIndices
    .map((idx) => landmarks[idx])
    .filter((pt): pt is NormalizedPoint2D => Boolean(pt))
    .map(clampNormalizedPoint);

  if (contour.length < 8) {
    return null;
  }

  const bounds = computeBounds(contour);
  const rawCenter = landmarks[irisCenterIndex];
  const irisCenter = rawCenter
    ? clampNormalizedPoint(rawCenter)
    : { x: bounds.centerX, y: bounds.centerY };

  let irisRadius = bounds.height * 0.42;
  if (landmarks.length >= 478) {
    const ringPoints = irisRingIndices
      .map((idx) => landmarks[idx])
      .filter((pt): pt is NormalizedPoint2D => Boolean(pt));
    if (ringPoints.length > 0) {
      const avgDist =
        ringPoints.reduce(
          (sum, pt) =>
            sum + Math.hypot(pt.x - irisCenter.x, pt.y - irisCenter.y),
          0,
        ) / ringPoints.length;
      if (avgDist > 0.001) {
        irisRadius = avgDist;
      }
    }
  }

  const maxDispX = Math.max(0.001, (bounds.width - irisRadius * 1.45) * 0.45);
  const maxDispY = Math.max(0.0006, bounds.height * 0.24);

  return {
    contour,
    irisCenter,
    irisRadius,
    bounds,
    apertureRatio: bounds.height / bounds.width,
    maxDisplacement: { x: maxDispX, y: maxDispY },
  };
}

export function extractEyebrowGeometry(
  landmarks: readonly NormalizedPoint2D[],
  indices: readonly number[],
): EyebrowGeometry | null {
  const points = indices
    .map((idx) => landmarks[idx])
    .filter((pt): pt is NormalizedPoint2D => Boolean(pt))
    .map(clampNormalizedPoint);

  if (points.length < 4) {
    return null;
  }

  return {
    points,
    bounds: computeBounds(points),
  };
}

export function estimateHeadPose(
  landmarks: readonly NormalizedPoint2D[],
): HeadPoseEstimate | null {
  const nose = landmarks[1];
  const rightOuter = landmarks[33];
  const leftOuter = landmarks[263];

  if (!nose || !rightOuter || !leftOuter) {
    return null;
  }

  const midEyeX = (rightOuter.x + leftOuter.x) * 0.5;
  const midEyeY = (rightOuter.y + leftOuter.y) * 0.5;
  const interOcular = Math.max(0.01, Math.hypot(leftOuter.x - rightOuter.x, leftOuter.y - rightOuter.y));

  const yaw = Math.min(1, Math.max(-1, ((nose.x - midEyeX) / interOcular) * 2.2));
  const pitch = Math.min(1, Math.max(-1, ((nose.y - midEyeY) / interOcular - 0.35) * 2));
  const roll = Math.atan2(leftOuter.y - rightOuter.y, leftOuter.x - rightOuter.x);

  return { yaw, pitch, roll };
}

/**
 * Clamps a normalized gaze vector [-1, 1] into anatomically safe pixel-normalized
 * displacement within an eye's contour boundaries.
 */
export function clampGazeDisplacement(
  gazeX: number,
  gazeY: number,
  eye: EyeGeometry,
  maxScale = 0.75,
): { readonly dx: number; readonly dy: number } {
  const clampedX = Math.min(1, Math.max(-1, gazeX));
  const clampedY = Math.min(1, Math.max(-1, gazeY));
  const safeScale = Math.min(1, Math.max(0.1, maxScale));

  return {
    dx: clampedX * eye.maxDisplacement.x * safeScale,
    dy: clampedY * eye.maxDisplacement.y * safeScale,
  };
}

function buildEllipseContour(
  center: NormalizedPoint2D,
  width: number,
  height: number,
): readonly NormalizedPoint2D[] {
  const pts: NormalizedPoint2D[] = [];
  const rx = width * 0.5;
  const ry = height * 0.5;
  for (let i = 0; i < 16; i++) {
    const theta = (i / 16) * Math.PI * 2;
    pts.push(
      clampNormalizedPoint({
        x: center.x + Math.cos(theta) * rx,
        y: center.y + Math.sin(theta) * ry,
      }),
    );
  }
  return pts;
}

function buildManualEye(
  center: NormalizedPoint2D,
  width: number,
  height: number,
): EyeGeometry {
  const contour = buildEllipseContour(center, width, height);
  const bounds = computeBounds(contour);
  const irisRadius = height * 0.44;
  return {
    contour,
    irisCenter: clampNormalizedPoint(center),
    irisRadius,
    bounds,
    apertureRatio: bounds.height / bounds.width,
    maxDisplacement: {
      x: Math.max(0.001, (bounds.width - irisRadius * 1.45) * 0.45),
      y: Math.max(0.0006, bounds.height * 0.24),
    },
  };
}

export function buildManualCalibrationResult(
  portraitId: PortraitId,
  input: ManualEyeCalibrationInput,
): FaceAnalysisResult {
  const leftEye = buildManualEye(input.leftEyeCenter, input.eyeWidth, input.eyeHeight);
  const rightEye = buildManualEye(input.rightEyeCenter, input.eyeWidth, input.eyeHeight);

  return {
    portraitId,
    status: 'manual',
    source: 'manual-calibration',
    confidence: 1,
    leftEye,
    rightEye,
    leftEyebrow: null,
    rightEyebrow: null,
    headPose: { yaw: 0, pitch: 0, roll: 0 },
    eyeClosureScore: { left: 0, right: 0 },
    landmarkCount: 32,
    diagnosticNote: 'Manual eye boundary calibration active',
  };
}

