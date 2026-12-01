import type {
  MemoryNavigationDirection,
  MemoryTransitionStyle,
} from '../types/memory';

export interface MemoryTransitionCurve {
  readonly durationMs: number;
  readonly opacity: number;
  readonly translateX: number;
}

export function getMemoryTransitionDuration(
  style: MemoryTransitionStyle,
  reducedMotion: boolean,
): number {
  if (reducedMotion) {
    return 60;
  }
  switch (style) {
    case 'soft-dissolve':
      return 680;
    case 'particle-reconstruction':
      return 860;
    case 'directional-reveal':
      return 640;
    case 'gentle-fade':
      return 760;
  }
}

export function computeMemoryTransitionCurve(
  style: MemoryTransitionStyle,
  progress: number,
  direction: MemoryNavigationDirection,
  reducedMotion: boolean,
): MemoryTransitionCurve {
  const t = Math.min(1, Math.max(0, progress));
  const durationMs = getMemoryTransitionDuration(style, reducedMotion);

  if (reducedMotion) {
    return { durationMs, opacity: 1, translateX: 0 };
  }

  const eased = 1 - Math.pow(1 - t, 3);
  const dirSign = direction === 'backward' ? -1 : 1;

  switch (style) {
    case 'directional-reveal':
      return {
        durationMs,
        opacity: 0.25 + eased * 0.75,
        translateX: (1 - eased) * 18 * dirSign,
      };
    case 'soft-dissolve':
    case 'gentle-fade':
    case 'particle-reconstruction':
      return {
        durationMs,
        opacity: 0.35 + eased * 0.65,
        translateX: 0,
      };
  }
}

