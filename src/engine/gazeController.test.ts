import { describe, expect, it } from 'vitest';
import { buildManualCalibrationResult } from './faceGeometry';
import { GazeController } from './gazeController';

const MOCK_ANALYSIS = buildManualCalibrationResult('photo-05', {
  leftEyeCenter: { x: 0.55, y: 0.42 },
  rightEyeCenter: { x: 0.45, y: 0.42 },
  eyeWidth: 0.04,
  eyeHeight: 0.02,
});

describe('GazeController', () => {
  it('tracks pointer movement smoothly and restores neutral gaze on leave', () => {
    const controller = new GazeController();

    // Pointer enters on the right-top side
    for (let i = 0; i < 20; i++) {
      controller.update(16, { x: 0.8, y: -0.6, active: true }, MOCK_ANALYSIS, false);
    }
    const tracking = controller.snapshot();
    expect(tracking.state).toBe('TRACKING');
    expect(tracking.x).toBeGreaterThan(0.5);
    expect(tracking.y).toBeLessThan(-0.3);

    // Pointer leaves -> transitions through RETURNING back to IDLE
    const leaving = controller.update(
      16,
      { x: 0, y: 0, active: false },
      MOCK_ANALYSIS,
      false,
    );
    expect(leaving.state).toBe('RETURNING');

    for (let i = 0; i < 80; i++) {
      controller.update(32, { x: 0, y: 0, active: false }, MOCK_ANALYSIS, false);
    }
    const restored = controller.snapshot();
    expect(restored.state).toBe('IDLE');
    expect(restored.x).toBe(0);
    expect(restored.y).toBe(0);
  });

  it('disables tracking when landmarks are unavailable or reduced motion is enabled', () => {
    const controller = new GazeController();

    const noFace = controller.update(16, { x: 0.5, y: 0.5, active: true }, null, false);
    expect(noFace.state).toBe('DISABLED');
    expect(noFace.x).toBe(0);

    controller.setReducedMotion(true);
    const reduced = controller.update(
      16,
      { x: 0.8, y: 0.8, active: true },
      MOCK_ANALYSIS,
      false,
    );
    expect(reduced.state).toBe('IDLE');
    expect(reduced.x).toBe(0);
    expect(reduced.y).toBe(0);
  });
});

