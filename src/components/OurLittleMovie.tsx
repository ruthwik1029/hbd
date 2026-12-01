import { useEffect, useState } from 'react';
import { MEMORY_SEQUENCE } from '../config/memories';
import { getPortraitById } from '../config/portraits';
import { LITTLE_MOVIE_CONFIG } from '../config/universeConfig';
import { useExperience } from '../state/experienceStore';
import { YaliniStickerLayer } from './YaliniStickerLayer';

/**
 * "Our Little Movie" — Cinematic 9-photo birthday mini-film preserving
 * the exact 01 -> 09 sequence with gentle motion, captions, and explicit playback controls.
 */
export function OurLittleMovie() {
  const {
    reducedMotion,
    state: { audioStatus },
    activateAudio,
    togglePlayPauseAudio,
  } = useExperience();

  const isMusicPlaying = audioStatus === 'active';

  // stage: -1 = opening title, 0..8 = 9 photographs, 9 = closing dedication
  const [stage, setStage] = useState<number>(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const duration = stage === -1 ? 2600 : LITTLE_MOVIE_CONFIG.slideDurationMs;
    const timer = window.setTimeout(() => {
      if (stage >= MEMORY_SEQUENCE.length) {
        setPlaying(false);
      } else {
        setStage((s) => s + 1);
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [playing, stage]);

  const activeMemory =
    stage >= 0 && stage < MEMORY_SEQUENCE.length ? MEMORY_SEQUENCE[stage] : null;
  const activePortrait = activeMemory ? getPortraitById(activeMemory.portraitId) : null;

  const handleStartOrToggle = () => {
    if (stage >= MEMORY_SEQUENCE.length) {
      setStage(-1);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  };

  const handleReplay = () => {
    setStage(-1);
    setPlaying(true);
  };

  return (
    <section
      id="our-little-movie"
      aria-label={LITTLE_MOVIE_CONFIG.heading}
      className="relative mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer section="movie" reducedMotion={reducedMotion} />
      <div className="mb-8 text-center">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Cinematic Reel · 01 → 09
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {LITTLE_MOVIE_CONFIG.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)]">
          {LITTLE_MOVIE_CONFIG.subtitle}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--her-border-muted)] bg-[#110a0f] shadow-2xl">
        <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[#140c11]">
          {stage === -1 && (
            <div className="space-y-2 px-6 text-center">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
                A Birthday Film
              </p>
              <h3 className="font-editorial text-4xl text-[var(--her-ink-ivory)] sm:text-5xl">
                {LITTLE_MOVIE_CONFIG.openingTitle}
              </h3>
              <p className="font-editorial text-lg italic text-[var(--her-ink-secondary)]">
                {LITTLE_MOVIE_CONFIG.openingSubtitle}
              </p>
            </div>
          )}

          {activeMemory && activePortrait && (
            <div className="relative h-full w-full overflow-hidden">
              <img
                key={activePortrait.id}
                src={activePortrait.path}
                alt={`Film frame ${activePortrait.code}: ${activeMemory.title}`}
                className={`h-full w-full object-contain transition-transform duration-[4000ms] ease-out ${
                  playing && !reducedMotion ? 'scale-[1.04]' : 'scale-100'
                }`}
                style={{ filter: 'brightness(1.06) contrast(1.04) saturate(1.16)' }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 py-4 text-center">
                <p className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
                  Frame {activePortrait.code} of 09 · {activeMemory.title}
                </p>
                <p className="font-editorial mt-0.5 text-base italic text-[var(--her-ink-ivory)] sm:text-lg">
                  {activeMemory.caption}
                </p>
              </div>
            </div>
          )}

          {stage >= MEMORY_SEQUENCE.length && (
            <div className="space-y-2 px-6 text-center">
              <h3 className="font-editorial text-4xl text-[var(--her-accent-blush)] sm:text-5xl">
                {LITTLE_MOVIE_CONFIG.closingTitle}
              </h3>
              <p className="font-editorial text-lg italic text-[var(--her-ink-ivory)]">
                {LITTLE_MOVIE_CONFIG.closingSubtitle}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--her-border-muted)] bg-[var(--her-bg-surface)] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleStartOrToggle}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-rose)]/75 bg-[#e88ca5]/25 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)]"
            >
              {playing ? 'Pause Film' : stage >= MEMORY_SEQUENCE.length ? 'Replay Film' : 'Play Film'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStage((s) => Math.max(-1, s - 1));
              }}
              disabled={stage <= -1}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase text-[var(--her-ink-secondary)] disabled:opacity-35"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStage((s) => Math.min(MEMORY_SEQUENCE.length, s + 1));
              }}
              disabled={stage >= MEMORY_SEQUENCE.length}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase text-[var(--her-ink-secondary)] disabled:opacity-35"
            >
              Next
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase text-[var(--her-ink-secondary)]"
            >
              Restart
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (audioStatus === 'locked') {
                void activateAudio();
              } else {
                void togglePlayPauseAudio();
              }
            }}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)]"
          >
            {isMusicPlaying ? 'Music: On' : 'Music: Off'}
          </button>
        </div>
      </div>
    </section>
  );
}
