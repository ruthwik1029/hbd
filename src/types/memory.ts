import type { PortraitId, RenderMode } from './experience';

export type MemoryTransitionStyle =
  | 'soft-dissolve'
  | 'particle-reconstruction'
  | 'directional-reveal'
  | 'gentle-fade';

export type MemoryNavigationDirection = 'forward' | 'backward' | 'direct';

export type MemoryTransitionStatus = 'idle' | 'transitioning';

export interface MemoryEntry {
  readonly id: string;
  readonly portraitId: PortraitId;
  readonly order: number;
  readonly title: string;
  readonly caption?: string;
  readonly dateLabel?: string;
  readonly transitionStyle: MemoryTransitionStyle;
  readonly defaultMode: RenderMode;
}

export interface MemorySequenceState {
  readonly activeMemoryId: string;
  readonly activeIndex: number;
  readonly visitedIds: readonly string[];
  readonly transitionStatus: MemoryTransitionStatus;
  readonly direction: MemoryNavigationDirection;
  readonly activeTransitionStyle: MemoryTransitionStyle;
  readonly arrivedAtFinal: boolean;
  readonly sequenceCompleted: boolean;
  readonly phase07HandoffReady: boolean;
}

