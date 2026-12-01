import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_MEMORY_ID } from '../config/memories';
import { useExperience } from '../state/experienceStore';
import type { PortraitId } from '../types/experience';
import { BirthdayCake } from './BirthdayCake';
import { BirthdayFinale } from './BirthdayFinale';
import { BirthdayHeartOpening } from './BirthdayHeartOpening';
import { BirthdayHero } from './BirthdayHero';
import { BirthdayLetter } from './BirthdayLetter';
import { BirthdayMessage } from './BirthdayMessage';
import { BloomingGarden } from './BloomingGarden';
import { BouquetBuilder } from './BouquetBuilder';
import { DistanceSection } from './DistanceSection';
import { FinalReveal } from './FinalReveal';
import { FloatingHeartLayer, type HeartBurst } from './FloatingHeartLayer';
import { FloralParticleLayer } from './FloralParticleLayer';
import { HudOverlay } from './HudOverlay';
import { LittleGiftRoom } from './LittleGiftRoom';
import { LittleWorldNav } from './LittleWorldNav';
import { LoveCoupons } from './LoveCoupons';
import { LoveNotes } from './LoveNotes';
import { LoveSnowfall } from './LoveSnowfall';
import { MemoryConstellation } from './MemoryConstellation';
import { MemoryGarden } from './MemoryGarden';
import { OurLittleMovie } from './OurLittleMovie';
import { ScratchReveal } from './ScratchReveal';
import { SkyOfReasons } from './SkyOfReasons';
import { TimeCapsule } from './TimeCapsule';
import { TwelveLetters } from './TwelveLetters';
import { VirtualHug } from './VirtualHug';
import { VoiceLetter } from './VoiceLetter';
import { WishOrb } from './WishOrb';
import { StickerLightbox } from './YaliniStickerLayer';

export function AppShell() {
  const {
    activeMemory,
    reducedMotion,
    state: {
      hasEnteredExperience,
      memoryState: { phase07HandoffReady },
    },
    nextMemory,
    prevMemory,
    selectMemory,
  } = useExperience();

  const [burstNonce, setBurstNonce] = useState(0);
  const [heartBursts, setHeartBursts] = useState<HeartBurst[]>([]);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [lightbox, setLightbox] = useState<{
    portraitId: PortraitId | null;
    caption: string;
  }>({ portraitId: null, caption: '' });

  const burstIdRef = useRef(0);
  const burstTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = burstTimersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const triggerFloralBurst = useCallback(() => {
    setBurstNonce((n) => n + 1);
  }, []);

  const triggerBloom = useCallback(
    (x: number, y: number) => {
      triggerFloralBurst();
      if (reducedMotion) return;
      const id = ++burstIdRef.current;
      setHeartBursts((prev) => [...prev.slice(-5), { id, x, y }]);
      const timer = window.setTimeout(() => {
        setHeartBursts((prev) => prev.filter((item) => item.id !== id));
      }, 1700);
      burstTimersRef.current.push(timer);
    },
    [reducedMotion, triggerFloralBurst],
  );

  const handleDiscover = useCallback(
    (discoveryId: string, x: number, y: number) => {
      triggerBloom(x, y);
      setDiscoveredIds((prev) =>
        prev.includes(discoveryId) ? prev : [...prev, discoveryId],
      );
    },
    [triggerBloom],
  );

  const handleInspectSticker = useCallback(
    (portraitId: PortraitId, caption: string) => {
      setLightbox({ portraitId, caption });
    },
    [],
  );

  useEffect(() => {
    if (!hasEnteredExperience || phase07HandoffReady) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prevMemory();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextMemory();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasEnteredExperience, nextMemory, phase07HandoffReady, prevMemory]);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-[var(--her-bg-void)] text-[var(--her-ink-ivory)]">
      <a
        href="#portrait-stage"
        className="font-mono-tech sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[var(--her-ink-ivory)] focus:px-3 focus:py-2 focus:text-xs focus:text-[var(--her-bg-void)]"
      >
        Skip to portrait stage
      </a>

      <div aria-live="polite" className="sr-only">
        Active memory {String(activeMemory.order).padStart(2, '0')}: {activeMemory.title}
      </div>

      <FloralParticleLayer reducedMotion={reducedMotion} burstNonce={burstNonce} />
      <FloatingHeartLayer reducedMotion={reducedMotion} bursts={heartBursts} />
      <LoveSnowfall
        reducedMotion={reducedMotion}
        densityMultiplier={hasEnteredExperience ? 0.85 : 0.35}
      />

      <HudOverlay />

      <main className="relative z-20 flex-1">
        <BirthdayHero
          onFlowerTap={triggerBloom}
          onDiscover={handleDiscover}
          onInspectSticker={handleInspectSticker}
        />

        {hasEnteredExperience && (
          <div
            style={{
              background:
                'linear-gradient(180deg, #140c11 0%, #1b1016 20%, #22141c 50%, #1c1118 80%, #140c11 100%)',
            }}
          >
            <BirthdayMessage
              onFlowerTap={triggerBloom}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <BloomingGarden
              onBloom={triggerBloom}
              onDiscover={handleDiscover}
              discoveredIds={discoveredIds}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <LoveNotes
              onNoteTap={triggerBloom}
              onDiscover={handleDiscover}
              discoveredIds={discoveredIds}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <TwelveLetters
              onLetterOpen={triggerBloom}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <ScratchReveal onReveal={triggerBloom} />
            <MemoryGarden
              onMemoryTransition={triggerFloralBurst}
              onDiscover={handleDiscover}
            />
            <OurLittleMovie />
            <MemoryConstellation
              onDiscover={handleDiscover}
              discoveredIds={discoveredIds}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <BouquetBuilder
              onFinish={triggerBloom}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <SkyOfReasons
              onStarLit={triggerBloom}
              onDiscover={handleDiscover}
              discoveredIds={discoveredIds}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <LittleGiftRoom
              onGiftOpen={triggerBloom}
              onDiscover={handleDiscover}
              discoveredIds={discoveredIds}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <LoveCoupons
              onCollect={triggerBloom}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <DistanceSection
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <BirthdayCake
              onCelebrate={triggerBloom}
              onDiscover={handleDiscover}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
            <VoiceLetter onOpen={triggerBloom} />
            <TimeCapsule />
            <WishOrb onWishSubmit={triggerBloom} />
            <VirtualHug onHug={triggerBloom} />
            <BirthdayLetter
              onLetterOpen={triggerBloom}
              onDiscover={handleDiscover}
              onContinueToFinale={() => scrollToId('birthday-finale')}
            />
            <BirthdayFinale
              onReplayExperience={() => {
                selectMemory(INITIAL_MEMORY_ID);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onReturnToMemories={() => scrollToId('memory-garden')}
              onCelebrate={triggerBloom}
              onDiscover={handleDiscover}
              reducedMotion={reducedMotion}
              onInspectSticker={handleInspectSticker}
            />
          </div>
        )}
      </main>

      {hasEnteredExperience && <LittleWorldNav discoveredIds={discoveredIds} />}

      <StickerLightbox
        portraitId={lightbox.portraitId}
        caption={lightbox.caption}
        onClose={() => setLightbox({ portraitId: null, caption: '' })}
      />
      <FinalReveal />
      <BirthdayHeartOpening onBloom={triggerBloom} />
    </div>
  );
}
