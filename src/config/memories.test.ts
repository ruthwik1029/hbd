import { describe, expect, it } from 'vitest';
import {
  canStepMemory,
  getBoundedAdjacentMemory,
  getMemoryById,
  getMemoryByPortraitId,
  INITIAL_MEMORY_ID,
  MEMORY_SEQUENCE,
} from './memories';
import { PORTRAIT_COLLECTION } from './portraits';

describe('MEMORY_SEQUENCE', () => {
  it('starts at memory-01 and maps all nine memories in strict 01-09 order', () => {
    expect(INITIAL_MEMORY_ID).toBe('memory-01');
    expect(MEMORY_SEQUENCE).toHaveLength(9);

    MEMORY_SEQUENCE.forEach((memory, index) => {
      const num = String(index + 1).padStart(2, '0');
      expect(memory.id).toBe(`memory-${num}`);
      expect(memory.portraitId).toBe(`photo-${num}`);
      expect(memory.order).toBe(index + 1);
    });

    for (const portrait of PORTRAIT_COLLECTION) {
      const mem = getMemoryByPortraitId(portrait.id);
      expect(mem.portraitId).toBe(portrait.id);
    }
  });

  it('enforces intentional beginning and ending boundaries without accidental looping', () => {
    expect(canStepMemory(0, 'prev')).toBe(false);
    expect(canStepMemory(0, 'next')).toBe(true);
    expect(canStepMemory(8, 'next')).toBe(false);
    expect(canStepMemory(8, 'prev')).toBe(true);

    expect(getBoundedAdjacentMemory('memory-01', 'prev')).toBeNull();
    expect(getBoundedAdjacentMemory('memory-09', 'next')).toBeNull();
    expect(getBoundedAdjacentMemory('memory-05', 'next')?.id).toBe('memory-06');
    expect(getMemoryById('memory-05').title).toBe('Yalini');
  });
});

