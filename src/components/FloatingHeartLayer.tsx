import type { CSSProperties } from 'react';

export interface HeartBurst {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

const AMBIENT_HEARTS = [
  { id: 'h1', left: '8%', top: '72%', size: 12, color: '#E88CA5', outlined: false, delay: '0s', duration: '6.2s', drift: '14px' },
  { id: 'h2', left: '22%', top: '84%', size: 10, color: '#E5C99B', outlined: true, delay: '1.4s', duration: '5.4s', drift: '-12px' },
  { id: 'h3', left: '78%', top: '76%', size: 13, color: '#F7C5D2', outlined: false, delay: '0.8s', duration: '6.8s', drift: '16px' },
  { id: 'h4', left: '91%', top: '66%', size: 11, color: '#E88CA5', outlined: true, delay: '2.1s', duration: '5.8s', drift: '-14px' },
  { id: 'h5', left: '48%', top: '88%', size: 9, color: '#E5C99B', outlined: false, delay: '2.8s', duration: '6.4s', drift: '10px' },
] as const;

function HeartSvg({
  size,
  color,
  outlined,
}: {
  size: number;
  color: string;
  outlined: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z"
        fill={outlined ? 'none' : color}
        fillOpacity={outlined ? 0 : 0.72}
        stroke={color}
        strokeOpacity="0.85"
        strokeWidth={outlined ? 1.8 : 0.8}
      />
    </svg>
  );
}

export interface FloatingHeartLayerProps {
  readonly reducedMotion: boolean;
  readonly bursts: readonly HeartBurst[];
}

/**
 * Renders subtle ambient translucent/outlined floating hearts and interactive
 * tap/click heart bursts without obstructing portraits or text.
 */
export function FloatingHeartLayer({
  reducedMotion,
  bursts,
}: FloatingHeartLayerProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {!reducedMotion &&
        AMBIENT_HEARTS.map((heart) => (
          <div
            key={heart.id}
            className="animate-heart-float absolute"
            style={
              {
                left: heart.left,
                top: heart.top,
                animationDelay: heart.delay,
                '--heart-duration': heart.duration,
                '--heart-drift': heart.drift,
              } as CSSProperties
            }
          >
            <HeartSvg size={heart.size} color={heart.color} outlined={heart.outlined} />
          </div>
        ))}

      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="fixed"
          style={{ left: burst.x, top: burst.y }}
        >
          {[
            { dx: -18, dur: '1.5s', size: 13, color: '#E88CA5', outlined: false },
            { dx: 14, dur: '1.7s', size: 11, color: '#E5C99B', outlined: true },
            { dx: 0, dur: '1.4s', size: 15, color: '#F7C5D2', outlined: false },
          ].map((piece, idx) => (
            <div
              key={idx}
              className="animate-heart-float absolute -translate-x-1/2 -translate-y-1/2"
              style={
                {
                  '--heart-duration': piece.dur,
                  '--heart-drift': `${piece.dx}px`,
                } as CSSProperties
              }
            >
              <HeartSvg size={piece.size} color={piece.color} outlined={piece.outlined} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

