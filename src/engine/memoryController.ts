import {
  getBoundedAdjacentMemory,
  getMemoryById,
  getMemoryIndex,
  MEMORY_SEQUENCE,
} from '../config/memories';
import type {
  MemoryNavigationDirection,
  MemorySequenceState,
} from '../types/memory';

export function createInitialMemoryState(
  initialMemoryId: string,
): MemorySequenceState {
  const memory = getMemoryById(initialMemoryId);
  const index = getMemoryIndex(memory.id);
  return {
    activeMemoryId: memory.id,
    activeIndex: index,
    visitedIds: [memory.id],
    transitionStatus: 'idle',
    direction: 'direct',
    activeTransitionStyle: memory.transitionStyle,
    arrivedAtFinal: index === MEMORY_SEQUENCE.length - 1,
    sequenceCompleted: false,
    phase07HandoffReady: false,
  };
}

export function resolveMemoryNavigation(
  state: MemorySequenceState,
  targetMemoryId: string,
  direction: MemoryNavigationDirection,
): MemorySequenceState {
  const target = getMemoryById(targetMemoryId);
  if (target.id === state.activeMemoryId) {
    return state;
  }

  const nextIndex = getMemoryIndex(target.id);
  const visitedSet = new Set(state.visitedIds);
  visitedSet.add(target.id);
  const visitedIds = Array.from(visitedSet);

  const arrivedAtFinal = nextIndex === MEMORY_SEQUENCE.length - 1;
  const sequenceCompleted =
    state.sequenceCompleted ||
    visitedIds.length >= MEMORY_SEQUENCE.length ||
    arrivedAtFinal;

  return {
    ...state,
    activeMemoryId: target.id,
    activeIndex: nextIndex,
    visitedIds,
    transitionStatus: 'transitioning',
    direction,
    activeTransitionStyle: target.transitionStyle,
    arrivedAtFinal,
    sequenceCompleted,
  };
}

export function stepMemoryState(
  state: MemorySequenceState,
  step: 'prev' | 'next',
): MemorySequenceState {
  const nextMemory = getBoundedAdjacentMemory(state.activeMemoryId, step);
  if (!nextMemory) {
    return state;
  }
  return resolveMemoryNavigation(
    state,
    nextMemory.id,
    step === 'next' ? 'forward' : 'backward',
  );
}

/**
 * Coordinates async transition completion tokens so rapid repeated navigation
 * safely cancels obsolete transitions without stale callbacks.
 */
export class MemoryTransitionCoordinator {
  private activeToken = 0;
  private timerId: ReturnType<typeof setTimeout> | null = null;

  public scheduleCompletion(durationMs: number, onComplete: () => void): number {
    this.cancel();
    const token = ++this.activeToken;
    this.timerId = setTimeout(() => {
      if (this.activeToken === token) {
        this.timerId = null;
        onComplete();
      }
    }, Math.max(0, durationMs));
    return token;
  }

  public cancel(): void {
    this.activeToken++;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public getActiveToken(): number {
    return this.activeToken;
  }

  public dispose(): void {
    this.cancel();
  }
}
