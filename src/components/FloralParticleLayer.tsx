import { useEffect, useMemo, useRef } from 'react';

export type FloralKind = 'rose-petal' | 'blossom-petal' | 'flower' | 'leaf' | 'mote';

interface FloralItem {
  readonly id: number;
  readonly kind: FloralKind;
  readonly color: string;
  readonly size: number;
  readonly depth: number; // 0.4 .. 1.0 parallax & speed
  readonly baseX: number; // 0..100 vw
  readonly speedY: number; // vh/sec
  readonly swayAmp: number; // vw
  readonly swayFreq: number;
  readonly spinSpeed: number; // deg/sec
  readonly phase: number;
}

const PALETTE = [
  '#E88CA5', // warm rose pink
  '#F7C5D2', // soft blush
  '#E5C99B', // champagne gold
  '#F6B89E', // peach
  '#CBB7E8', // delicate lavender
  '#EE8F7D', // warm coral
  '#8FB399', // botanical sage
] as const;

const KINDS: readonly FloralKind[] = [
  'rose-petal',
  'blossom-petal',
  'flower',
  'rose-petal',
  'leaf',
  'blossom-petal',
  'mote',
];

function createItems(count: number): FloralItem[] {
  return Array.from({ length: count }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    const color =
      kind === 'leaf'
        ? '#8FB399'
        : kind === 'mote'
          ? '#E5C99B'
          : PALETTE[i % (PALETTE.length - 1)];
    return {
      id: i,
      kind,
      color,
      size: kind === 'mote' ? 7 : kind === 'flower' ? 18 + (i % 3) * 4 : 14 + (i % 4) * 3,
      depth: 0.45 + ((i * 23) % 55) / 100,
      baseX: ((i * 37 + 11) % 94) + 3,
      speedY: 2.8 + ((i * 17) % 30) / 10,
      swayAmp: 1.6 + ((i * 13) % 24) / 10,
      swayFreq: 0.45 + ((i * 7) % 10) / 20,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (14 + ((i * 11) % 24)),
      phase: i * 1.37,
    };
  });
}

function FloralGlyph({ kind, color, size }: { kind: FloralKind; color: string; size: number }) {
  if (kind === 'mote') {
    return (
      <span
        className="block rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color} 0%, transparent 72%)`,
        }}
      />
    );
  }

  if (kind === 'leaf') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19 5C11 5 6 10 5 19C14 18 19 13 19 5Z"
          fill={color}
          fillOpacity="0.62"
        />
        <path d="M6 18C10 14 14 10 18 6" stroke="#FCF7F2" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    );
  }

  if (kind === 'flower') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="12"
            cy="6.5"
            rx="3.2"
            ry="4.8"
            fill={color}
            fillOpacity="0.78"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
        <circle cx="12" cy="12" r="2.2" fill="#E5C99B" />
      </svg>
    );
  }

  // rose-petal or blossom-petal
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={
          kind === 'rose-petal'
            ? 'M12 3C16.5 6 19 11 16.5 16.5C14.5 20.5 9.5 20.5 7.5 16.5C5 11 7.5 6 12 3Z'
            : 'M12 4C15 7.5 17 12 14.5 17C13 19.5 11 19.5 9.5 17C7 12 9 7.5 12 4Z'
        }
        fill={color}
        fillOpacity="0.72"
      />
    </svg>
  );
}

export interface FloralParticleLayerProps {
  readonly reducedMotion: boolean;
  readonly burstNonce?: number;
}

/**
 * Lightweight GPU-composited floral & petal layer with gentle curved drift,
 * pointer breeze response, depth parallax, and burst support.
 */
export function FloralParticleLayer({
  reducedMotion,
  burstNonce = 0,
}: FloralParticleLayerProps) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const items = useMemo(() => createItems(isMobile ? 9 : 18), [isMobile]);
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pointerNormRef = useRef({ x: 0, y: 0 });
  const burstBoostRef = useRef(0);

  useEffect(() => {
    if (burstNonce > 0) {
      burstBoostRef.current = 1;
    }
  }, [burstNonce]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      return;
    }

    const handlePointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerNormRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerNormRef.current.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    window.addEventListener('pointermove', handlePointer, { passive: true });

    let rafId: number | null = null;
    let lastTs: number | null = null;
    const yPositions = items.map((_, i) => ((i * 19) % 108) - 8);

    const tick = (ts: number) => {
      if (document.hidden) {
        lastTs = ts;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dtSec = lastTs === null ? 0.016 : Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const timeSec = ts * 0.001;

      if (burstBoostRef.current > 0.01) {
        burstBoostRef.current *= Math.exp(-2.2 * dtSec);
      } else {
        burstBoostRef.current = 0;
      }

      const breezeX = pointerNormRef.current.x * 3.5;
      const boost = 1 + burstBoostRef.current * 1.4;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        yPositions[i] += item.speedY * item.depth * boost * dtSec;
        if (yPositions[i] > 108) {
          yPositions[i] = -8;
        }

        const y = yPositions[i];
        const x =
          item.baseX +
          Math.sin(timeSec * item.swayFreq + item.phase) * item.swayAmp +
          breezeX * item.depth;
        const rot = timeSec * item.spinSpeed + item.phase * 40;
        const edgeFade = y < 4 ? Math.max(0, (y + 8) / 12) : y > 92 ? Math.max(0, (108 - y) / 16) : 1;

        const el = nodeRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) rotate(${rot.toFixed(1)}deg)`;
          el.style.opacity = (edgeFade * (0.42 + item.depth * 0.45)).toFixed(2);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointer);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [items, reducedMotion]);

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-45"
      >
        {items.slice(0, 4).map((item, idx) => (
          <div
            key={item.id}
            style={{
              position: 'absolute',
              left: `${idx % 2 === 0 ? 4 + idx * 3 : 88 - idx * 3}%`,
              top: `${14 + idx * 20}%`,
            }}
          >
            <FloralGlyph kind={item.kind} color={item.color} size={item.size} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {items.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          className="absolute top-0 left-0 will-change-transform"
          style={{ opacity: 0 }}
        >
          <FloralGlyph kind={item.kind} color={item.color} size={item.size} />
        </div>
      ))}
    </div>
  );
}

