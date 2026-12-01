import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { PointerState } from '../types/experience';

const NEUTRAL_POINTER: PointerState = { x: 0, y: 0, active: false };

/**
 * Tracks normalized pointer and touch coordinates [-1, 1] in a mutable ref
 * so the 60fps canvas loop can read pointer presence without triggering React re-renders.
 */
export function usePointerTracker() {
  const pointerRef = useRef<PointerState>(NEUTRAL_POINTER);

  const updateFromClient = useCallback(
    (clientX: number, clientY: number, target: HTMLElement) => {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current = {
        x: Math.min(1, Math.max(-1, nx)),
        y: Math.min(1, Math.max(-1, ny)),
        active: true,
      };
    },
    [],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      updateFromClient(event.clientX, event.clientY, event.currentTarget);
    },
    [updateFromClient],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      updateFromClient(event.clientX, event.clientY, event.currentTarget);
    },
    [updateFromClient],
  );

  const onPointerLeave = useCallback(() => {
    pointerRef.current = NEUTRAL_POINTER;
  }, []);

  return {
    pointerRef,
    handlers: {
      onPointerMove,
      onPointerDown,
      onPointerLeave,
      onPointerCancel: onPointerLeave,
    },
  };
}

