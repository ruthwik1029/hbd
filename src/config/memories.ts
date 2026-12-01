import type { PortraitId } from '../types/experience';
import type { MemoryEntry } from '../types/memory';
import { getPortraitById, PRIMARY_PORTRAIT_ID } from './portraits';

/**
 * Centralized memory sequence configuration backed by the nine verified
 * local photographs in PORTRAIT_COLLECTION.
 */
export const MEMORY_SEQUENCE: readonly MemoryEntry[] = [
  {
    id: 'memory-01',
    portraitId: getPortraitById('photo-01').id,
    order: 1,
    title: 'First Encounter',
    caption: 'Where a quiet hello began to mean everything.',
    transitionStyle: 'soft-dissolve',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-02',
    portraitId: getPortraitById('photo-02').id,
    order: 2,
    title: 'A Closer Look',
    caption: 'The gentleness in the way you look at the world.',
    transitionStyle: 'particle-reconstruction',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-03',
    portraitId: getPortraitById('photo-03').id,
    order: 3,
    title: 'Playful Moment',
    caption: 'A lightness that makes even ordinary days brighter.',
    transitionStyle: 'directional-reveal',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-04',
    portraitId: getPortraitById('photo-04').id,
    order: 4,
    title: 'Monochrome Memory',
    caption: 'Even in black and white, your warmth stays unmistakable.',
    transitionStyle: 'gentle-fade',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-05',
    portraitId: getPortraitById(PRIMARY_PORTRAIT_ID).id,
    order: 5,
    title: 'Yalini',
    caption: 'The frame where everything returns—my Kutti.',
    transitionStyle: 'particle-reconstruction',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-06',
    portraitId: getPortraitById('photo-06').id,
    order: 6,
    title: 'A Candid Moment',
    caption: 'Kindness that never asks to be noticed.',
    transitionStyle: 'soft-dissolve',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-07',
    portraitId: getPortraitById('photo-07').id,
    order: 7,
    title: 'After Dark',
    caption: 'Even when the miles feel wide at night, you never feel far.',
    transitionStyle: 'gentle-fade',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-08',
    portraitId: getPortraitById('photo-08').id,
    order: 8,
    title: 'A Quiet Moment',
    caption: 'Thank you for always making me feel like a priority.',
    transitionStyle: 'directional-reveal',
    defaultMode: 'pure-ascii',
  },
  {
    id: 'memory-09',
    portraitId: getPortraitById('photo-09').id,
    order: 9,
    title: 'The Last Smile',
    caption: 'Two years in, and every part of me still looks forward to what is ahead.',
    transitionStyle: 'particle-reconstruction',
    defaultMode: 'pure-ascii',
  },
] as const;

export const INITIAL_MEMORY_ID = 'memory-01';

export function getMemoryById(memoryId: string): MemoryEntry {
  return (
    MEMORY_SEQUENCE.find((m) => m.id === memoryId) ??
    MEMORY_SEQUENCE.find((m) => m.id === INITIAL_MEMORY_ID) ??
    MEMORY_SEQUENCE[0]
  );
}

export function getMemoryByPortraitId(portraitId: PortraitId): MemoryEntry {
  return (
    MEMORY_SEQUENCE.find((m) => m.portraitId === portraitId) ??
    getMemoryById(INITIAL_MEMORY_ID)
  );
}

export function getMemoryIndex(memoryId: string): number {
  const idx = MEMORY_SEQUENCE.findIndex((m) => m.id === memoryId);
  return idx === -1 ? 0 : idx;
}

export function canStepMemory(
  currentIndex: number,
  direction: 'prev' | 'next',
): boolean {
  if (direction === 'prev') {
    return currentIndex > 0;
  }
  return currentIndex < MEMORY_SEQUENCE.length - 1;
}

export function getBoundedAdjacentMemory(
  currentId: string,
  direction: 'prev' | 'next',
): MemoryEntry | null {
  const idx = getMemoryIndex(currentId);
  if (!canStepMemory(idx, direction)) {
    return null;
  }
  const nextIdx = direction === 'next' ? idx + 1 : idx - 1;
  return MEMORY_SEQUENCE[nextIdx];
}
