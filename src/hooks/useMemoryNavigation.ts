import { canStepMemory, MEMORY_SEQUENCE } from '../config/memories';
import { useExperience } from '../state/experienceStore';

export function useMemoryNavigation() {
  const {
    activeMemory,
    state: { memoryState },
    selectMemory,
    nextMemory,
    prevMemory,
    triggerPhase07Handoff,
  } = useExperience();

  const total = MEMORY_SEQUENCE.length;
  const hasPrev = canStepMemory(memoryState.activeIndex, 'prev');
  const hasNext = canStepMemory(memoryState.activeIndex, 'next');
  const progressRatio = (memoryState.activeIndex + 1) / total;

  return {
    memories: MEMORY_SEQUENCE,
    activeMemory,
    activeIndex: memoryState.activeIndex,
    total,
    visitedIds: memoryState.visitedIds,
    transitionStatus: memoryState.transitionStatus,
    direction: memoryState.direction,
    activeTransitionStyle: memoryState.activeTransitionStyle,
    arrivedAtFinal: memoryState.arrivedAtFinal,
    sequenceCompleted: memoryState.sequenceCompleted,
    phase07HandoffReady: memoryState.phase07HandoffReady,
    hasPrev,
    hasNext,
    progressRatio,
    selectMemory,
    nextMemory,
    prevMemory,
    triggerPhase07Handoff,
  };
}

