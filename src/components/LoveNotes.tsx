import { useEffect, useMemo, useState } from 'react';
import { REMINDERS_CONFIG, type ReminderCardStyle, type ReminderItem } from '../config/reminders';
import { getStickerCollectionByIds } from '../config/yaliniStickers';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

const FAVOURITES_STORAGE_KEY = 'her-exe-favourite-reminders';

const ACCENT_STYLES: Record<ReminderItem['accent'], string> = {
  rose: 'border-[#e88ca5]/40 bg-[#2a1721]/90',
  champagne: 'border-[#e5c99b]/40 bg-[#271d18]/90',
  peach: 'border-[#f6b89e]/40 bg-[#2b1a19]/90',
  lavender: 'border-[#cbb7e8]/40 bg-[#21192a]/90',
  sage: 'border-[#8fb399]/40 bg-[#18231d]/90',
  blush: 'border-[#f7c5d2]/40 bg-[#2a1822]/90',
};

const STYLE_BADGE: Record<ReminderCardStyle, string> = {
  handwritten: 'Handwritten Card',
  paper: 'Floating Note',
  envelope: 'Sealed Note',
  flower: 'Petal Card',
  polaroid: 'Mini Polaroid',
  token: 'Keepsake Token',
};

export interface LoveNotesProps {
  readonly onNoteTap?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly discoveredIds?: readonly string[];
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

function loadFavouriteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

/**
 * "Little Things I Want You to Remember" — Interactive collection of affectionate
 * reminders with unfolding second messages, mini photo stickers, favourites,
 * shuffle, random pick, and a milestone photo-burst reveal.
 */
export function LoveNotes({
  onNoteTap,
  onDiscover,
  discoveredIds = [],
  reducedMotion = false,
  onInspectSticker,
}: LoveNotesProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [exploredIds, setExploredIds] = useState<string[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(loadFavouriteIds);
  const [filterMode, setFilterMode] = useState<'all' | 'favourites'>('all');
  const [orderIds, setOrderIds] = useState<string[]>(() =>
    REMINDERS_CONFIG.items.map((item) => item.id),
  );
  const [burstNonce, setBurstNonce] = useState(0);

  const secretFound = discoveredIds.includes('disc-notes');
  const milestoneUnlocked = exploredIds.length >= 5;

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [favouriteIds]);

  const orderedItems = useMemo(() => {
    const map = new Map<string, ReminderItem>(
      REMINDERS_CONFIG.items.map((item) => [item.id, item]),
    );
    const list = orderIds
      .map((id) => map.get(id))
      .filter((item): item is ReminderItem => Boolean(item));
    if (filterMode === 'favourites') {
      return list.filter((item) => favouriteIds.includes(item.id));
    }
    return list;
  }, [orderIds, filterMode, favouriteIds]);

  const selectReminder = (id: string, x?: number, y?: number) => {
    setActiveId((prev) => (prev === id ? null : id));
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (x !== undefined && y !== undefined) {
      onNoteTap?.(x, y);
    }
  };

  const handleToggle = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    selectReminder(id, rect.left + rect.width * 0.5, rect.top + rect.height * 0.35);
  };

  const handleToggleFavourite = (id: string) => {
    setFavouriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleRandomReminder = () => {
    const pool = REMINDERS_CONFIG.items.filter((item) => item.id !== activeId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? REMINDERS_CONFIG.items[0];
    setFilterMode('all');
    setActiveId(pick.id);
    setExploredIds((prev) => (prev.includes(pick.id) ? prev : [...prev, pick.id]));
  };

  const handleNextUnexplored = () => {
    setFilterMode('all');
    const next =
      REMINDERS_CONFIG.items.find((item) => !exploredIds.includes(item.id)) ??
      REMINDERS_CONFIG.items[(REMINDERS_CONFIG.items.findIndex((i) => i.id === activeId) + 1) % REMINDERS_CONFIG.items.length];
    setActiveId(next.id);
    setExploredIds((prev) => (prev.includes(next.id) ? prev : [...prev, next.id]));
  };

  const handleShuffle = () => {
    setOrderIds((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  return (
    <section
      id="love-notes"
      aria-label={REMINDERS_CONFIG.heading}
      className="relative mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="love-notes"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />

      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Journal Reminders · {exploredIds.length} / {REMINDERS_CONFIG.items.length} Explored · {favouriteIds.length} Favourites
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {REMINDERS_CONFIG.heading}
        </h2>
        <p className="font-editorial mx-auto mt-2 max-w-2xl text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {REMINDERS_CONFIG.subtitle}
        </p>

        {/* Interactive controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleRandomReminder}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-rose)]/65 bg-[#e88ca5]/20 px-4 py-1.5 text-[10px] uppercase tracking-[0.15em] text-[var(--her-ink-ivory)] transition-colors hover:bg-[#e88ca5]/35"
          >
            Random Reminder
          </button>
          <button
            type="button"
            onClick={handleNextUnexplored}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/55 px-4 py-1.5 text-[10px] uppercase tracking-[0.15em] text-[var(--her-accent-champagne)] transition-colors hover:bg-[#e5c99b]/15"
          >
            One More Little Reminder
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.15em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
          >
            Shuffle Cards
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            aria-pressed={filterMode === 'all'}
            className={`font-mono-tech cursor-pointer rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.15em] ${
              filterMode === 'all'
                ? 'border-[var(--her-accent-champagne)] bg-[#e5c99b]/20 text-[var(--her-ink-ivory)]'
                : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
            }`}
          >
            All ({REMINDERS_CONFIG.items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('favourites')}
            aria-pressed={filterMode === 'favourites'}
            className={`font-mono-tech cursor-pointer rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.15em] ${
              filterMode === 'favourites'
                ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/25 text-[var(--her-ink-ivory)]'
                : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
            }`}
          >
            Favourites ({favouriteIds.length})
          </button>
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onDiscover?.('disc-notes', rect.left + rect.width * 0.5, rect.top);
            }}
            aria-label="Inspect secret pocket note"
            className={`font-mono-tech cursor-pointer rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] transition-colors ${
              secretFound
                ? 'border-[var(--her-accent-rose)]/60 text-[var(--her-accent-blush)]'
                : 'border-[var(--her-border-muted)] text-[var(--her-ink-subtle)] hover:text-[var(--her-accent-champagne)]'
            }`}
          >
            {secretFound ? 'Secret Pocket Found ♥' : '✿ Secret Pocket Note'}
          </button>
        </div>
      </div>

      {orderedItems.length === 0 ? (
        <div className="rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/80 px-6 py-10 text-center">
          <p className="font-editorial text-xl italic text-[var(--her-ink-secondary)]">
            Tap “Save ♥” inside any reminder card to keep your favourites here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {orderedItems.map((note) => {
            const expanded = activeId === note.id;
            const isFav = favouriteIds.includes(note.id);
            const sticker = getStickerCollectionByIds([note.stickerId])[0];

            return (
              <div
                key={note.id}
                style={{
                  transform:
                    reducedMotion || expanded
                      ? 'rotate(0deg) translateY(-4px)'
                      : `rotate(${note.tiltDeg}deg)`,
                }}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-all duration-300 hover:shadow-[0_12px_32px_rgba(232,140,165,0.16)] ${ACCENT_STYLES[note.accent]}`}
              >
                <button
                  type="button"
                  onClick={(e) => handleToggle(note.id, e)}
                  aria-expanded={expanded}
                  className="flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-[var(--her-accent-champagne)]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-handwriting text-xl text-[var(--her-accent-champagne)]">
                      {note.heading}
                    </span>
                    <span className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--her-accent-rose)]">
                      ♥ {note.number}
                    </span>
                  </div>

                  <span className="font-mono-tech mt-0.5 text-[8px] uppercase tracking-[0.18em] text-[var(--her-ink-subtle)]">
                    {STYLE_BADGE[note.cardStyle]}
                  </span>

                  <p className="font-editorial my-3 text-lg leading-snug text-[var(--her-ink-ivory)]">
                    {note.message}
                  </p>

                  <div className="flex w-full items-center justify-between border-t border-white/10 pt-2.5">
                    <span className="font-handwriting text-base text-[var(--her-ink-secondary)]">
                      {note.footnote}
                    </span>
                    <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-blush)]">
                      {expanded ? 'Unfolded ♥' : 'Tap to unfold'}
                    </span>
                  </div>
                </button>

                {expanded && (
                  <div className="mt-3.5 space-y-3 border-t border-white/15 pt-3.5">
                    <p className="font-editorial text-sm italic leading-relaxed text-[var(--her-accent-blush)]">
                      {note.supportingMessage}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      {sticker && (
                        <button
                          type="button"
                          onClick={() => onInspectSticker?.(sticker.portraitId, sticker.label)}
                          aria-label={`Inspect photo from ${note.heading}`}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-black/20 px-2 py-1 text-left transition-transform hover:scale-105"
                        >
                          <img
                            src={sticker.assetPath}
                            alt={sticker.label}
                            className="h-10 w-10 object-contain"
                          />
                          <span className="font-mono-tech text-[8px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)]">
                            View Photo
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleFavourite(note.id)}
                        aria-pressed={isFav}
                        aria-label={`${isFav ? 'Remove' : 'Save'} ${note.heading} ${isFav ? 'from' : 'to'} favourites`}
                        className={`font-mono-tech cursor-pointer rounded-full border px-3 py-1 text-[9px] uppercase tracking-[0.14em] transition-colors ${
                          isFav
                            ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/25 text-[var(--her-ink-ivory)]'
                            : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                        }`}
                      >
                        {isFav ? 'Saved ♥' : 'Save ♥'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {milestoneUnlocked && (
        <div className="mt-8">
          <PhotoBurstReveal
            active
            preset="gentle"
            stickerIds={['st-02', 'st-13', 'st-20', 'st-28']}
            title={REMINDERS_CONFIG.finalRevealTitle}
            note={REMINDERS_CONFIG.finalRevealMessage}
            subNote={REMINDERS_CONFIG.finalRevealSubNote}
            reducedMotion={reducedMotion}
            replayNonce={burstNonce}
            onInspectPhoto={onInspectSticker}
            onReplay={() => setBurstNonce((n) => n + 1)}
          />
        </div>
      )}
    </section>
  );
}
