import { useExperience } from '../state/experienceStore';

export function AudioControl() {
  const {
    reducedMotion,
    soundtrackTitle,
    state: { audioStatus, audioVolume },
    activateAudio,
    togglePlayPauseAudio,
    toggleMuteAudio,
    setAudioVolume,
  } = useExperience();

  if (audioStatus === 'unsupported') {
    return (
      <span
        className="font-mono-tech inline-flex items-center border border-[var(--her-border-muted)] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-subtle)]"
        aria-label="Audio unavailable in this browser"
      >
        Sound N/A
      </span>
    );
  }

  const isLocked = audioStatus === 'locked';
  const isActivating = audioStatus === 'activating';
  const isPlaying = audioStatus === 'active';
  const isMuted = audioStatus === 'muted';
  const isUnlocked = !isLocked && !isActivating;

  const playLabel = isLocked
    ? `Play ${soundtrackTitle}`
    : isPlaying || isMuted
      ? `Pause ${soundtrackTitle}`
      : `Resume ${soundtrackTitle}`;

  const handlePlayPause = () => {
    if (isLocked) {
      void activateAudio();
    } else {
      void togglePlayPauseAudio();
    }
  };

  return (
    <div
      role="group"
      aria-label={`Soundtrack control: ${soundtrackTitle}`}
      className="inline-flex items-center gap-1.5 border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 px-2.5 py-1 text-[10px] text-[var(--her-ink-ivory)]"
    >
      {/* Minimal 3-bar animated indicator */}
      <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
        <span
          className={`w-[2px] bg-[var(--her-accent-champagne)] transition-all ${
            isPlaying && !reducedMotion
              ? 'h-2.5 animate-pulse'
              : isPlaying
                ? 'h-2'
                : 'h-1 opacity-45'
          }`}
        />
        <span
          className={`w-[2px] bg-[var(--her-accent-champagne)] transition-all ${
            isPlaying && !reducedMotion
              ? 'h-1.5 animate-pulse'
              : isPlaying
                ? 'h-2.5'
                : 'h-1.5 opacity-45'
          }`}
        />
        <span
          className={`w-[2px] bg-[var(--her-accent-champagne)] transition-all ${
            isPlaying && !reducedMotion
              ? 'h-2 animate-pulse'
              : isPlaying
                ? 'h-1.5'
                : 'h-1 opacity-45'
          }`}
        />
      </span>

      <span className="font-editorial hidden text-xs italic tracking-[0.04em] text-[var(--her-ink-secondary)] md:inline">
        {soundtrackTitle}
      </span>

      <button
        type="button"
        onClick={handlePlayPause}
        disabled={isActivating}
        aria-label={playLabel}
        aria-pressed={isPlaying}
        className="font-mono-tech cursor-pointer uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] transition-colors hover:text-[var(--her-accent-champagne)] disabled:cursor-wait disabled:opacity-60"
      >
        {isLocked
          ? 'Play'
          : isActivating
            ? 'Init'
            : isPlaying || isMuted
              ? 'Pause'
              : 'Resume'}
      </button>

      {isUnlocked && (
        <>
          <button
            type="button"
            onClick={() => void toggleMuteAudio()}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={isMuted}
            className="font-mono-tech cursor-pointer border-l border-[var(--her-border-muted)] pl-1.5 uppercase tracking-[0.12em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
          >
            {isMuted ? 'Unmute' : 'Mute'}
          </button>

          <input
            type="range"
            aria-label="Soundtrack volume"
            min={0}
            max={100}
            value={Math.round(audioVolume * 100)}
            onChange={(e) => setAudioVolume(Number(e.target.value) / 100)}
            className="hidden w-14 accent-[#D8C7A8] sm:inline-block"
          />
        </>
      )}
    </div>
  );
}
