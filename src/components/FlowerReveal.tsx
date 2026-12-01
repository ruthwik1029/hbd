import { useEffect, useState } from 'react';
import type { GardenFlowerItem } from '../config/loveExpansion';
import type { PortraitId } from '../types/experience';
import { FlowerArtwork } from './FlowerArtwork';
import { PhotoBurstReveal, type PhotoBurstPreset } from './PhotoBurstReveal';

export interface FlowerChoreography {
  readonly styleLabel: string;
  readonly preset: PhotoBurstPreset;
  readonly stickerIds: readonly string[];
  readonly hiddenNote: string;
  readonly motionClass: string;
}

const FLOWER_CHOREOGRAPHY: Record<GardenFlowerItem['kind'], FlowerChoreography> = {
  rose: {
    styleLabel: 'Velvet Petal Bloom',
    preset: 'romantic',
    stickerIds: ['st-05', 'st-12', 'st-20', 'st-28'],
    hiddenNote: 'Every time I look at these photographs, I am reminded how effortlessly you brighten my world.',
    motionClass: 'scale-110 rotate-3',
  },
  cherry: {
    styleLabel: 'Drifting Blossom Shower',
    preset: 'gentle',
    stickerIds: ['st-02', 'st-13', 'st-22'],
    hiddenNote: 'Like cherry blossoms in warm spring air, your sweetness lingers in every memory.',
    motionClass: 'scale-110 -rotate-3',
  },
  tulip: {
    styleLabel: 'Upward Sunlit Bloom',
    preset: 'gentle',
    stickerIds: ['st-01', 'st-15', 'st-25'],
    hiddenNote: 'A gentle reminder that your kindness makes every quiet day feel softer.',
    motionClass: 'scale-110 -translate-y-1',
  },
  daisy: {
    styleLabel: 'Radiant Petal Spin',
    preset: 'surprise',
    stickerIds: ['st-03', 'st-14', 'st-29', 'st-30'],
    hiddenNote: 'Keep smiling, Kutti — your joy is the brightest thing in this whole universe.',
    motionClass: 'scale-115 rotate-12',
  },
  wildflower: {
    styleLabel: 'Free-Spirit Sparkle',
    preset: 'memory',
    stickerIds: ['st-04', 'st-16', 'st-17'],
    hiddenNote: 'Uniquely lovely, wonderfully gentle, and always worth celebrating.',
    motionClass: 'scale-110 -rotate-6',
  },
  peony: {
    styleLabel: 'Layered Heart Expansion',
    preset: 'celebration',
    stickerIds: ['st-06', 'st-18', 'st-21', 'st-24'],
    hiddenNote: 'Hidden inside this peony is one simple truth: you are deeply cherished, Kutti.',
    motionClass: 'scale-125',
  },
  lavender: {
    styleLabel: 'Calm Breeze Sway',
    preset: 'memory',
    stickerIds: ['st-08', 'st-26', 'st-27'],
    hiddenNote: 'Talking to you feels like breathing in calm after a long day.',
    motionClass: 'scale-110 rotate-2',
  },
  lotus: {
    styleLabel: 'Golden Dawn Reveal',
    preset: 'celebration',
    stickerIds: ['st-07', 'st-09', 'st-19', 'st-23'],
    hiddenNote: 'Bright, graceful, and genuinely one of a kind — Happy 18th Birthday, Yalini.',
    motionClass: 'scale-115',
  },
};

export interface FlowerRevealProps {
  readonly flower: GardenFlowerItem | null;
  readonly reducedMotion?: boolean;
  readonly onClose: () => void;
  readonly onInspectPhoto?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Reusable interactive flower gift reveal: enlarges and blooms the chosen flower,
 * triggers a flower-specific choreography, and bursts 3-4 Yalini photo stickers.
 */
export function FlowerReveal({
  flower,
  reducedMotion = false,
  onClose,
  onInspectPhoto,
}: FlowerRevealProps) {
  const [replayNonce, setReplayNonce] = useState(0);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!flower) {
      setOpened(false);
      return;
    }
    if (reducedMotion) {
      setOpened(true);
      return;
    }
    setOpened(false);
    const t = window.setTimeout(() => setOpened(true), 45);
    return () => window.clearTimeout(t);
  }, [flower, replayNonce, reducedMotion]);

  useEffect(() => {
    if (!flower) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flower, onClose]);

  if (!flower) return null;

  const choreo = FLOWER_CHOREOGRAPHY[flower.kind];

  return (
    <div
      role="region"
      aria-label={`${flower.name} reveal`}
      className="mt-6 rounded-2xl border border-[var(--her-accent-rose)]/45 bg-[#291720]/95 p-5 text-center shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
          {flower.name} · {choreo.styleLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${flower.name} reveal`}
          className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
        >
          Close
        </button>
      </div>

      {/* Central blooming flower with glow */}
      <div className="relative mx-auto my-4 flex h-24 w-24 items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full transition-transform duration-700"
          style={{
            background: `radial-gradient(circle, ${flower.color}44 0%, transparent 72%)`,
            transform: opened ? 'scale(1.35)' : 'scale(0.6)',
          }}
        />
        <div
          className={`relative transition-transform duration-700 ${
            !reducedMotion && opened ? choreo.motionClass : 'scale-100'
          }`}
        >
          <FlowerArtwork kind={flower.kind} color={flower.color} size={74} bloomed={opened} />
        </div>
      </div>

      <PhotoBurstReveal
        active
        preset={choreo.preset}
        stickerIds={choreo.stickerIds}
        note={flower.note}
        subNote={choreo.hiddenNote}
        reducedMotion={reducedMotion}
        replayNonce={replayNonce}
        onInspectPhoto={onInspectPhoto}
        onReplay={() => setReplayNonce((n) => n + 1)}
      />
    </div>
  );
}

