import { RENDER_MODES } from '../config/ascii';
import { STORY_DEDICATION } from '../config/story';
import { useExperience } from '../state/experienceStore';
import { AudioControl } from './AudioControl';
import { CalibrationPanel } from './CalibrationPanel';
import { DistanceMotif } from './DistanceMotif';

export function HudOverlay() {
  const {
    reducedMotion,
    state: {
      renderMode,
      calibrationOpen,
    },
    setRenderMode,
    toggleCalibration,
    toggleReducedMotion,
  } = useExperience();

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-30 flex w-full max-w-full flex-wrap items-center justify-between gap-2 border-b border-[var(--her-border-muted)]/60 bg-[var(--her-bg-void)]/80 px-3 py-2.5 backdrop-blur-sm sm:px-8 sm:py-3.5">
        <div className="pointer-events-auto flex items-baseline gap-3">
          <h1 className="font-editorial text-lg font-medium tracking-[0.18em] text-[var(--her-ink-ivory)] sm:text-xl">
            {STORY_DEDICATION.appTitle}
          </h1>
          <span className="font-editorial hidden text-xs italic tracking-[0.06em] text-[var(--her-accent-champagne)]/75 md:inline">
            for {STORY_DEDICATION.recipientName}
          </span>
          <div className="hidden lg:block">
            <DistanceMotif compact />
          </div>
        </div>

        <div className="pointer-events-auto flex w-full min-w-0 max-w-full flex-wrap items-center gap-1.5 sm:w-auto sm:gap-2">
          <div
            role="group"
            aria-label="Rendering mode"
            className="inline-flex max-w-full flex-wrap border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85"
          >
            {RENDER_MODES.map((mode) => {
              const active = renderMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setRenderMode(mode.id)}
                  aria-pressed={active}
                  className={`font-mono-tech cursor-pointer px-1.5 py-1 text-[9px] uppercase tracking-[0.1em] transition-colors sm:px-2.5 sm:text-[10px] sm:tracking-[0.14em] ${
                    active
                      ? 'bg-[var(--her-ink-ivory)] text-[var(--her-bg-void)]'
                      : 'text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleCalibration}
            aria-pressed={calibrationOpen}
            aria-label="Toggle developer calibration panel"
            className={`font-mono-tech cursor-pointer border px-2 py-1 text-[9px] uppercase tracking-[0.1em] transition-colors sm:px-2.5 sm:text-[10px] sm:tracking-[0.14em] ${
              calibrationOpen
                ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                : 'border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
            }`}
          >
            Calibrate
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={reducedMotion ? 'Disable reduced motion' : 'Enable reduced motion'}
            className="font-mono-tech hidden cursor-pointer border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] transition-colors hover:border-[var(--her-border-strong)] hover:text-[var(--her-ink-ivory)] sm:inline-flex"
          >
            {reducedMotion ? 'Still' : 'Motion'}
          </button>

          <AudioControl />
        </div>
      </header>

      <CalibrationPanel />
    </>
  );
}
