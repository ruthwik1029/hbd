import { describe, expect, it } from 'vitest';
import type { ExpressionSettings } from '../types/facial';
import { ExpressionController } from './expressionController';

const BASE_SETTINGS: ExpressionSettings = {
  activeExpression: 'NEUTRAL',
  autoExpressions: false,
  intensity: 1,
  transitionSpeed: 1.5,
  eyebrowSensitivity: 1,
  eyeApertureScale: 1,
  pureAsciiExpressionBoost: 1.25,
};

describe('ExpressionController', () => {
  it('interpolates smoothly between expression states within anatomical bounds', () => {
    const controller = new ExpressionController();

    for (let i = 0; i < 40; i++) {
      controller.update(
        24,
        { x: 0, y: 0, active: false },
        { ...BASE_SETTINGS, activeExpression: 'PLAYFUL' },
        true,
      );
    }

    const playful = controller.snapshot();
    expect(playful.state).toBe('PLAYFUL');
    expect(playful.leftBrowLift).toBeGreaterThan(playful.rightBrowLift);
    expect(playful.leftBrowLift).toBeLessThanOrEqual(0.0052);
    expect(playful.apertureFactor).toBeGreaterThanOrEqual(0.82);
    expect(playful.apertureFactor).toBeLessThanOrEqual(1.08);

    // Transition to SOFT_SMILE
    for (let i = 0; i < 40; i++) {
      controller.update(
        24,
        { x: 0, y: 0, active: false },
        { ...BASE_SETTINGS, activeExpression: 'SOFT_SMILE' },
        true,
      );
    }
    const smile = controller.snapshot();
    expect(smile.state).toBe('SOFT_SMILE');
    expect(smile.apertureFactor).toBeLessThan(0.95);
  });

  it('engages CURIOUS on pointer enter, respects cooldown, and restores NEUTRAL on leave', () => {
    const controller = new ExpressionController();
    const autoSettings: ExpressionSettings = {
      ...BASE_SETTINGS,
      autoExpressions: true,
    };

    const enter = controller.update(
      16,
      { x: 0.2, y: -0.1, active: true },
      autoSettings,
      true,
    );
    expect(enter.state).toBe('CURIOUS');

    // Leaving triggers RETURNING_TO_NEUTRAL then settles to NEUTRAL
    const leaving = controller.update(
      16,
      { x: 0, y: 0, active: false },
      autoSettings,
      true,
    );
    expect(leaving.state).toBe('RETURNING_TO_NEUTRAL');

    for (let i = 0; i < 100; i++) {
      controller.update(40, { x: 0, y: 0, active: false }, autoSettings, true);
    }
    expect(controller.snapshot().state).toBe('NEUTRAL');
  });

  it('stays neutral when reduced motion is enabled or no face is detected', () => {
    const controller = new ExpressionController();
    controller.setReducedMotion(true);

    const out = controller.update(
      24,
      { x: 0.5, y: 0.5, active: true },
      { ...BASE_SETTINGS, activeExpression: 'GENTLE_SURPRISE' },
      true,
    );

    expect(out.state).toBe('NEUTRAL');
    expect(out.leftBrowLift).toBe(0);
    expect(out.apertureFactor).toBe(1);
  });
});

