import { describe, expect, it } from 'vitest';
import { BlinkController } from './blinkController';

describe('BlinkController', () => {
  it('completes a full natural blink closure and reopening lifecycle', () => {
    const controller = new BlinkController(() => 0.5);

    expect(controller.snapshot().openness).toBe(1);
    controller.triggerBlink();
    expect(controller.snapshot().isBlinking).toBe(true);

    // Midway through closure (~50ms)
    const closing = controller.update(50);
    expect(closing.openness).toBeLessThan(1);
    expect(closing.isBlinking).toBe(true);

    // Complete blink (> 225ms total)
    controller.update(90);
    controller.update(90);
    const finished = controller.update(50);
    expect(finished.openness).toBe(1);
    expect(finished.isBlinking).toBe(false);
  });

  it('keeps eyes open when reduced motion is enabled', () => {
    const controller = new BlinkController(() => 0.1);
    controller.setReducedMotion(true);
    controller.triggerBlink();

    const state = controller.update(50);
    expect(state.openness).toBe(1);
    expect(state.isBlinking).toBe(false);
  });
});

