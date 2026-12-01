import { describe, expect, it } from 'vitest';
import { FrameMetricsTracker } from './frameMetrics';

describe('FrameMetricsTracker', () => {
  it('measures 60 FPS and 120 FPS delivered intervals accurately without hardcoding', () => {
    const tracker60 = new FrameMetricsTracker();
    for (let i = 0; i < 30; i++) {
      tracker60.recordFrame(i * 16.6667);
    }
    const snap60 = tracker60.getSnapshot();
    expect(snap60.averageFps).toBe(60);
    expect(snap60.estimatedRefreshHz).toBe(60);
    expect(snap60.consistencyPct).toBeGreaterThan(95);

    const tracker90 = new FrameMetricsTracker();
    for (let i = 0; i < 30; i++) {
      tracker90.recordFrame(i * 11.1111);
    }
    const snap90 = tracker90.getSnapshot();
    expect(snap90.averageFps).toBe(90);
    expect(snap90.estimatedRefreshHz).toBe(90);

    const tracker120 = new FrameMetricsTracker();
    for (let i = 0; i < 30; i++) {
      tracker120.recordFrame(i * 8.3333);
    }
    const snap120 = tracker120.getSnapshot();
    expect(snap120.averageFps).toBe(120);
    expect(snap120.estimatedRefreshHz).toBe(120);

    tracker120.reset();
    expect(tracker120.getSnapshot().averageFps).toBe(0);
  });
});

