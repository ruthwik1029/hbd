import { afterEach, describe, expect, it, vi } from 'vitest';
import { FinalRevealController } from './revealController';

describe('FinalRevealController', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('progresses through all reveal phases and paragraphs cleanly', () => {
    vi.useFakeTimers();
    const phases: string[] = [];
    const controller = new FinalRevealController(2, {
      callbacks: {
        onPhaseChange: (p) => phases.push(p),
      },
    });

    controller.start();
    expect(controller.getSnapshot().phase).toBe('PREPARING');

    vi.advanceTimersByTime(600);
    expect(controller.getSnapshot().phase).toBe('PORTRAIT_TRANSITION');

    vi.advanceTimersByTime(1450);
    expect(controller.getSnapshot().phase).toBe('LETTER_INTRODUCTION');

    vi.advanceTimersByTime(650);
    expect(controller.getSnapshot().phase).toBe('LETTER_REVEAL');
    expect(controller.getSnapshot().revealedCount).toBe(1);

    vi.advanceTimersByTime(1250);
    expect(controller.getSnapshot().revealedCount).toBe(2);
    expect(controller.getSnapshot().phase).toBe('COMPLETE');
    expect(controller.getSnapshot().completedInSession).toBe(true);
    expect(phases).toEqual([
      'PREPARING',
      'PORTRAIT_TRANSITION',
      'LETTER_INTRODUCTION',
      'LETTER_REVEAL',
      'COMPLETE',
    ]);

    controller.dispose();
  });

  it('supports revealAll, replay, cancel, and reduced-motion immediate completion', () => {
    vi.useFakeTimers();
    const controller = new FinalRevealController(3);

    controller.start();
    controller.revealAll();
    expect(controller.getSnapshot().phase).toBe('COMPLETE');
    expect(controller.getSnapshot().allRevealed).toBe(true);

    controller.replay();
    expect(controller.getSnapshot().phase).toBe('PREPARING');
    expect(controller.getSnapshot().revealedCount).toBe(0);

    controller.cancel();
    expect(controller.getSnapshot().phase).toBe('IDLE');
    vi.advanceTimersByTime(5000);
    expect(controller.getSnapshot().phase).toBe('IDLE');

    controller.setReducedMotion(true);
    controller.start();
    expect(controller.getSnapshot().phase).toBe('COMPLETE');
    expect(controller.getSnapshot().allRevealed).toBe(true);

    controller.dispose();
  });
});

