import { describe, expect, it } from 'vitest';
import type { NormalizedPoint2D } from '../types/facial';
import {
  buildManualCalibrationResult,
  clampGazeDisplacement,
  clampNormalizedPoint,
  estimateHeadPose,
  extractEyebrowGeometry,
  extractEyeGeometry,
  LEFT_EYEBROW_INDICES,
  LEFT_EYE_CONTOUR_INDICES,
  LEFT_IRIS_CENTER_INDEX,
  LEFT_IRIS_RING_INDICES,
  RIGHT_EYE_CONTOUR_INDICES,
  RIGHT_IRIS_CENTER_INDEX,
  RIGHT_IRIS_RING_INDICES,
} from './faceGeometry';

function createSyntheticFaceLandmarks(): NormalizedPoint2D[] {
  const landmarks: NormalizedPoint2D[] = Array.from({ length: 478 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
  }));

  // Nose & outer eye corners for head pose
  landmarks[1] = { x: 0.5, y: 0.52 };
  landmarks[33] = { x: 0.41, y: 0.42 };
  landmarks[263] = { x: 0.59, y: 0.42 };

  // Left eye contour (around x=0.55, y=0.42)
  LEFT_EYE_CONTOUR_INDICES.forEach((idx, i) => {
    const theta = (i / LEFT_EYE_CONTOUR_INDICES.length) * Math.PI * 2;
    landmarks[idx] = {
      x: 0.55 + Math.cos(theta) * 0.025,
      y: 0.42 + Math.sin(theta) * 0.012,
    };
  });
  landmarks[LEFT_IRIS_CENTER_INDEX] = { x: 0.55, y: 0.42 };
  LEFT_IRIS_RING_INDICES.forEach((idx, i) => {
    const theta = (i / LEFT_IRIS_RING_INDICES.length) * Math.PI * 2;
    landmarks[idx] = {
      x: 0.55 + Math.cos(theta) * 0.008,
      y: 0.42 + Math.sin(theta) * 0.008,
    };
  });

  // Right eye contour (around x=0.45, y=0.42)
  RIGHT_EYE_CONTOUR_INDICES.forEach((idx, i) => {
    const theta = (i / RIGHT_EYE_CONTOUR_INDICES.length) * Math.PI * 2;
    landmarks[idx] = {
      x: 0.45 + Math.cos(theta) * 0.025,
      y: 0.42 + Math.sin(theta) * 0.012,
    };
  });
  landmarks[RIGHT_IRIS_CENTER_INDEX] = { x: 0.45, y: 0.42 };
  RIGHT_IRIS_RING_INDICES.forEach((idx, i) => {
    const theta = (i / RIGHT_IRIS_RING_INDICES.length) * Math.PI * 2;
    landmarks[idx] = {
      x: 0.45 + Math.cos(theta) * 0.008,
      y: 0.42 + Math.sin(theta) * 0.008,
    };
  });

  LEFT_EYEBROW_INDICES.forEach((idx, i) => {
    landmarks[idx] = { x: 0.52 + i * 0.006, y: 0.37 };
  });

  return landmarks;
}

describe('faceGeometry', () => {
  it('clamps normalized coordinates strictly within [0, 1]', () => {
    expect(clampNormalizedPoint({ x: -0.2, y: 1.4 })).toEqual({
      x: 0,
      y: 1,
      z: undefined,
    });
  });

  it('extracts left and right eye geometry, eyebrow geometry, and head pose', () => {
    const landmarks = createSyntheticFaceLandmarks();

    const leftEye = extractEyeGeometry(
      landmarks,
      LEFT_EYE_CONTOUR_INDICES,
      LEFT_IRIS_CENTER_INDEX,
      LEFT_IRIS_RING_INDICES,
    );
    const rightEye = extractEyeGeometry(
      landmarks,
      RIGHT_EYE_CONTOUR_INDICES,
      RIGHT_IRIS_CENTER_INDEX,
      RIGHT_IRIS_RING_INDICES,
    );
    const leftBrow = extractEyebrowGeometry(landmarks, LEFT_EYEBROW_INDICES);
    const pose = estimateHeadPose(landmarks);

    expect(leftEye).not.toBeNull();
    expect(rightEye).not.toBeNull();
    expect(leftEye!.irisCenter.x).toBeCloseTo(0.55, 2);
    expect(rightEye!.irisCenter.x).toBeCloseTo(0.45, 2);
    expect(leftBrow).not.toBeNull();
    expect(pose).not.toBeNull();
    expect(Math.abs(pose!.yaw)).toBeLessThan(0.1);
  });

  it('clamps gaze displacement within anatomical eye contour boundaries', () => {
    const landmarks = createSyntheticFaceLandmarks();
    const eye = extractEyeGeometry(
      landmarks,
      LEFT_EYE_CONTOUR_INDICES,
      LEFT_IRIS_CENTER_INDEX,
      LEFT_IRIS_RING_INDICES,
    )!;

    const extremeRight = clampGazeDisplacement(5, -5, eye, 1);
    expect(extremeRight.dx).toBeCloseTo(eye.maxDisplacement.x, 6);
    expect(extremeRight.dy).toBeCloseTo(-eye.maxDisplacement.y, 6);
  });

  it('builds a valid manual calibration fallback', () => {
    const manual = buildManualCalibrationResult('photo-05', {
      leftEyeCenter: { x: 0.55, y: 0.42 },
      rightEyeCenter: { x: 0.45, y: 0.42 },
      eyeWidth: 0.04,
      eyeHeight: 0.02,
    });

    expect(manual.status).toBe('manual');
    expect(manual.leftEye).not.toBeNull();
    expect(manual.rightEye).not.toBeNull();
  });
});

