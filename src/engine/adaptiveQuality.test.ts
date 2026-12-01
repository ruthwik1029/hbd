import { describe, expect, it } from 'vitest';
import { AdaptiveQualityController } from './adaptiveQuality';

describe('AdaptiveQualityController', () => {
  it('steps down quality under sustained low FPS and recovers when performance improves', () => {
    const ctrl = new AdaptiveQualityController();
    expect(ctrl.getLevel()).toBe('ultra');

    const slowSnap = {
      currentFps: 38,
      averageFps: 40,
      frameTimeMs: 25,
      consistencyPct: 75,
      droppedFrames: 5,
      estimatedRefreshHz: 60,
    };

    for (let i = 0; i < 3; i++) ctrl.evaluate(slowSnap);
    expect(ctrl.getLevel()).toBe('high');

    for (let i = 0; i < 3; i++) ctrl.evaluate(slowSnap);
    expect(ctrl.getLevel()).toBe('balanced');

    const healthySnap = {
      currentFps: 60,
      averageFps: 60,
      frameTimeMs: 16.6,
      consistencyPct: 98,
      droppedFrames: 0,
      estimatedRefreshHz: 60,
    };

    for (let i = 0; i < 8; i++) ctrl.evaluate(healthySnap);
    expect(ctrl.getLevel()).toBe('high');

    for (let i = 0; i < 8; i++) ctrl.evaluate(healthySnap);
    expect(ctrl.getLevel()).toBe('ultra');
  });
});

