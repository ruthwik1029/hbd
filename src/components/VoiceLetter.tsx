import { useEffect, useRef, useState } from 'react';
import { VOICE_LETTER_CONFIG } from '../config/universeConfig';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface VoiceLetterProps {
  readonly onOpen?: (x: number, y: number) => void;
}

/**
 * "Your Voice, Her Letter" — Envelope-opening handwritten letter paired with
 * a dedicated voice-note audio player that degrades gracefully if no real
 * recording file has been supplied yet.
 */
export function VoiceLetter({ onOpen }: VoiceLetterProps) {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      audioEl?.pause();
    };
  }, []);

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onOpen?.(rect.left + rect.width * 0.5, rect.top);
    setOpened(true);
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || audioUnavailable) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setAudioUnavailable(true);
      setPlaying(false);
    }
  };

  const handleReplay = async () => {
    const audio = audioRef.current;
    if (!audio || audioUnavailable) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setAudioUnavailable(true);
    }
  };

  const handleClose = () => {
    audioRef.current?.pause();
    setPlaying(false);
    setOpened(false);
  };

  return (
    <section
      id="voice-letter"
      aria-label={VOICE_LETTER_CONFIG.heading}
      className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="mb-8 text-center">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Audio &amp; Ink
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {VOICE_LETTER_CONFIG.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)]">
          {VOICE_LETTER_CONFIG.subtitle}
        </p>
      </div>

      {!opened ? (
        <div className="rounded-2xl border border-[var(--her-accent-champagne)]/45 bg-gradient-to-b from-[#2b1a23] to-[#1d1218] px-6 py-11 text-center shadow-xl sm:px-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--her-accent-rose)]/60 bg-[#e88ca5]/20 text-xl text-[var(--her-accent-blush)]">
            ♫
          </div>
          <p className="font-editorial text-2xl italic text-[var(--her-ink-ivory)]">
            A quiet letter with a space for my voice.
          </p>
          <button
            type="button"
            onClick={handleOpen}
            className="font-mono-tech mt-6 cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/75 bg-[#e88ca5]/25 px-7 py-3 text-xs uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] transition-all hover:bg-[#e88ca5]/40"
          >
            {VOICE_LETTER_CONFIG.openEnvelopeLabel}
          </button>
        </div>
      ) : (
        <div className="her-paper-texture rounded-2xl border border-[#e5c99b] p-6 text-[var(--her-paper-ink)] shadow-2xl sm:p-10">
          <audio
            ref={audioRef}
            src={VOICE_LETTER_CONFIG.audioSrc}
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onEnded={() => setPlaying(false)}
            onError={() => {
              setAudioUnavailable(true);
              setPlaying(false);
            }}
          />

          <div className="mb-6 rounded-xl border border-[#6e2541]/20 bg-white/55 p-4">
            {audioUnavailable ? (
              <p className="font-editorial text-sm italic text-[#6e2541]">
                {VOICE_LETTER_CONFIG.missingAudioNote}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? 'Pause voice letter' : 'Play voice letter'}
                      className="font-mono-tech cursor-pointer rounded-full bg-[#6e2541] px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#fcf7f2]"
                    >
                      {playing ? 'Pause' : 'Play Voice'}
                    </button>
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30]"
                    >
                      Replay
                    </button>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#4d1b30]">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={Math.max(1, Math.round(duration))}
                  value={Math.round(currentTime)}
                  aria-label="Voice letter progress"
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setCurrentTime(next);
                    if (audioRef.current) audioRef.current.currentTime = next;
                  }}
                  className="w-full accent-[#6e2541]"
                />
              </div>
            )}
          </div>

          <p className="font-handwriting text-3xl text-[#8d2f52]">
            {VOICE_LETTER_CONFIG.letterGreeting}
          </p>
          <div className="mt-4 space-y-4">
            {VOICE_LETTER_CONFIG.letterParagraphs.map((p, i) => (
              <p key={i} className="font-editorial text-lg leading-relaxed text-[#341c27] sm:text-xl">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#6e2541]/15 pt-4">
            <p className="font-handwriting text-2xl text-[#8d2f52]">
              {VOICE_LETTER_CONFIG.letterSignoff}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30]"
            >
              {VOICE_LETTER_CONFIG.closeLabel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

