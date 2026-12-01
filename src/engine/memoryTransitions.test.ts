import { describe, expect, it } from 'vitest';
import {
  computeMemoryTransitionCurve,
  getMemoryTransitionDuration,
} from './memoryTransitions';

describe('memoryTransitions', () => {
  it('computes directional and dissolve curves and simplifies under reduced motion', () => {
    const dir = computeMemoryTransitionCurve(
      'directional-reveal',
      0.5,
      'forward',
      false,
    );
    expect(dir.opacity).toBeGreaterThan(0.25);
    expect(dir.translateX).toBeGreaterThan(0);

    const reduced = computeMemoryTransitionCurve(
      'particle-reconstruction',
      0.2,
      'backward',
      true,
    );
    expect(reduced.opacity).toBe(1);
    expect(reduced.translateX).toBe(0);
    expect(getMemoryTransitionDuration('soft-dissolve', true)).toBe(60);
  });
});

