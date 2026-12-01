import { useEffect } from 'react';
import { useFinalReveal } from '../hooks/useFinalReveal';
import { LetterPresentation } from './LetterPresentation';

export function FinalReveal() {
  const {
    isActive,
    letter,
    snapshot,
    revealAll,
    replay,
    returnToMemories,
  } = useFinalReveal();

  useEffect(() => {
    if (!isActive) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        returnToMemories();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive, returnToMemories]);

  if (!isActive) {
    return null;
  }

  return (
    <div className="pointer-events-none relative z-30 flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
      <LetterPresentation
        letter={letter}
        snapshot={snapshot}
        onRevealAll={revealAll}
        onReplay={replay}
        onReturnToMemories={returnToMemories}
      />
    </div>
  );
}

