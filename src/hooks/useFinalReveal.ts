import { useCallback, useEffect, useRef, useState } from 'react';
import { FINAL_LETTER_CONTENT } from '../config/finalLetter';
import { FinalRevealController } from '../engine/revealController';
import { useExperience } from '../state/experienceStore';
import type { RevealPhase, RevealSnapshot } from '../types/reveal';

export function useFinalReveal() {
  const {
    reducedMotion,
    state: {
      memoryState: { phase07HandoffReady },
    },
    issueParticleCommand,
    exitPhase07Handoff,
    markFinaleCompleted,
  } = useExperience();

  const controllerRef = useRef<FinalRevealController | null>(null);
  const reducedMotionRef = useRef(reducedMotion);

  const getOrCreateController = useCallback(() => {
    if (!controllerRef.current) {
      controllerRef.current = new FinalRevealController(
        FINAL_LETTER_CONTENT.paragraphs.length,
        {
          reducedMotion: reducedMotionRef.current,
          callbacks: {
            onPhaseChange: (phase: RevealPhase) => {
              if (phase === 'PORTRAIT_TRANSITION') {
                issueParticleCommand('disintegrate');
              } else if (phase === 'LETTER_INTRODUCTION') {
                issueParticleCommand('reconstruct');
              } else if (phase === 'COMPLETE') {
                issueParticleCommand('reconstruct');
                markFinaleCompleted();
              }
            },
          },
        },
      );
    }
    return controllerRef.current;
  }, [issueParticleCommand, markFinaleCompleted]);

  const [snapshot, setSnapshot] = useState<RevealSnapshot>(() =>
    getOrCreateController().getSnapshot(),
  );

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    const controller = getOrCreateController();
    const unsubscribe = controller.subscribe(setSnapshot);
    if (phase07HandoffReady) {
      controller.start();
    } else {
      controller.cancel();
    }
    return () => {
      unsubscribe();
      controller.dispose();
      controllerRef.current = null;
    };
  }, [getOrCreateController, phase07HandoffReady]);

  const revealAll = useCallback(() => {
    controllerRef.current?.revealAll();
  }, []);

  const replay = useCallback(() => {
    controllerRef.current?.replay();
  }, []);

  const returnToMemories = useCallback(() => {
    controllerRef.current?.cancel();
    issueParticleCommand('reset');
    exitPhase07Handoff();
  }, [exitPhase07Handoff, issueParticleCommand]);

  return {
    isActive: phase07HandoffReady,
    letter: FINAL_LETTER_CONTENT,
    snapshot,
    revealAll,
    replay,
    returnToMemories,
  };
}
