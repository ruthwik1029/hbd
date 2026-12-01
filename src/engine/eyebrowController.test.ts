import { describe, expect, it } from 'vitest';
import { EyebrowController } from './eyebrowController';

describe('EyebrowController', () => {
  it('applies subtle, bounded eyebrow lift on upward and lateral gaze', () => {
    const controller = new EyebrowController();

    for (let i = 0; i < 30; i++) {
      controller.update(
        16,
        {
          x: 0.8,
          y: -0.9,
          targetX: 0.8,
          targetY: -0.9,
          state: 'TRACKING',
        },
        {
          state: 'CURIOUS',
          leftBrowLift: 0.002,
          rightBrowLift: 0.001,
          browCurve: 0.001,
          apertureFactor: 1.04,
          gazeOffsetX: 0,
          gazeOffsetY: 0,
        },
      );
    }

    const state = controller.snapshot();
    expect(state.leftLift).toBeGreaterThan(0);
    expect(state.leftLift).toBeLessThanOrEqual(0.0052);
    expect(state.rightLift).toBeLessThanOrEqual(0.0052);
    expect(state.leftLift).toBeGreaterThan(state.rightLift);
    expect(state.curve).toBeGreaterThan(0);
  });

  it('resets to resting position when disabled or reduced motion is active', () => {
    const controller = new EyebrowController();
    controller.setReducedMotion(true);

    const state = controller.update(16, {
      x: 0,
      y: -1,
      targetX: 0,
      targetY: -1,
      state: 'TRACKING',
    });

    expect(state.leftLift).toBe(0);
    expect(state.rightLift).toBe(0);
  });
});

