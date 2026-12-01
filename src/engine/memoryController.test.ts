import { describe, expect, it, vi } from 'vitest';
import {
  createInitialMemoryState,
  MemoryTransitionCoordinator,
  resolveMemoryNavigation,
  stepMemoryState,
} from './memoryController';

describe('memoryController', () => {
  it('tracks visited memories, direction, and final-memory completion', () => {
    let state = createInitialMemoryState('memory-05');
    expect(state.visitedIds).toEqual(['memory-05']);
    expect(state.arrivedAtFinal).toBe(false);

    state = stepMemoryState(state, 'next');
    expect(state.activeMemoryId).toBe('memory-06');
    expect(state.direction).toBe('forward');
    expect(state.transitionStatus).toBe('transitioning');
    expect(state.visitedIds).toContain('memory-06');

    state = resolveMemoryNavigation(state, 'memory-09', 'direct');
    expect(state.arrivedAtFinal).toBe(true);
    expect(state.sequenceCompleted).toBe(true);

    // Stepping past memory-09 does not wrap around
    const afterFinal = stepMemoryState(state, 'next');
    expect(afterFinal.activeMemoryId).toBe('memory-09');
  });

  it('cancels obsolete transitions safely during rapid repeated navigation', () => {
    vi.useFakeTimers();
    const coordinator = new MemoryTransitionCoordinator();
    const firstDone = vi.fn();
    const secondDone = vi.fn();

    coordinator.scheduleCompletion(500, firstDone);
    vi.advanceTimersByTime(200);
    coordinator.scheduleCompletion(500, secondDone);

    vi.advanceTimersByTime(500);
    expect(firstDone).not.toHaveBeenCalled();
    expect(secondDone).toHaveBeenCalledTimes(1);

    coordinator.dispose();
    vi.useRealTimers();
  });
});

