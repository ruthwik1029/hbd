import { describe, expect, it } from 'vitest';
import { buildManualCalibrationResult } from './faceGeometry';
import { FacialCompositor } from './facialCompositor';

describe('FacialCompositor', () => {
  it('composites localized eye/eyebrow deformation onto an offscreen canvas', () => {
    const compositor = new FacialCompositor();
    const img = new Image();
    Object.defineProperty(img, 'naturalWidth', { value: 1280 });
    Object.defineProperty(img, 'naturalHeight', { value: 720 });

    const analysis = buildManualCalibrationResult('photo-05', {
      leftEyeCenter: { x: 0.55, y: 0.42 },
      rightEyeCenter: { x: 0.45, y: 0.42 },
      eyeWidth: 0.04,
      eyeHeight: 0.02,
    });

    const out = compositor.compose(
      img,
      analysis,
      { x: 0.5, y: -0.3, targetX: 0.5, targetY: -0.3, state: 'TRACKING' },
      { openness: 0.6, isBlinking: true, nextBlinkInMs: 3000 },
      { leftLift: 0.002, rightLift: 0.002, curve: 0.001 },
      {
        showLandmarksOverlay: false,
        showEyeRegionOverlay: false,
        gazeEnabled: true,
        blinkEnabled: true,
        eyebrowEnabled: true,
        sensitivity: 1,
        maxDisplacement: 0.75,
      },
    );

    expect(out).not.toBeNull();
    expect(out!.width).toBe(1280);
    expect(out!.height).toBe(720);

    compositor.dispose();
  });
});

