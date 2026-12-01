export type FlowerArtworkKind =
  | 'rose'
  | 'cherry'
  | 'tulip'
  | 'daisy'
  | 'wildflower'
  | 'peony'
  | 'lavender'
  | 'lotus'
  | 'leaf';

export interface FlowerArtworkProps {
  readonly kind: FlowerArtworkKind;
  readonly color: string;
  readonly size?: number;
  readonly bloomed?: boolean;
}

/**
 * Custom illustrated SVG botanical artwork shared across the Blooming Garden
 * and Bouquet Builder.
 */
export function FlowerArtwork({
  kind,
  color,
  size = 56,
  bloomed = true,
}: FlowerArtworkProps) {
  const petalOpacity = bloomed ? 0.94 : 0.72;

  if (kind === 'leaf') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 58V22" stroke="#6E9479" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M32 42C20 40 14 30 16 18C26 20 32 28 32 42Z" fill={color} fillOpacity={petalOpacity} />
        <path d="M32 34C44 32 50 22 48 10C38 12 32 20 32 34Z" fill={color} fillOpacity={petalOpacity * 0.88} />
      </svg>
    );
  }

  if (kind === 'tulip') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 58V34" stroke="#8FB399" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M32 49C24 47 21 41 21 36C27 37 31 42 32 49Z" fill="#8FB399" fillOpacity="0.82" />
        <path
          d="M20 20C20 14 25 11 32 18C39 11 44 14 44 20C44 30 39 36 32 36C25 36 20 30 20 20Z"
          fill={color}
          fillOpacity={petalOpacity}
        />
        <path d="M26 16C29 11 35 11 38 16C36 26 34 32 32 34C30 32 28 26 26 16Z" fill="#FCF7F2" fillOpacity="0.25" />
      </svg>
    );
  }

  if (kind === 'lavender') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 58V14" stroke="#8FB399" strokeWidth="2.4" strokeLinecap="round" />
        {[16, 23, 30, 37].map((y, idx) => (
          <g key={y}>
            <ellipse cx={27 - (idx % 2)} cy={y} rx="4" ry="3" transform={`rotate(-24 27 ${y})`} fill={color} fillOpacity={petalOpacity} />
            <ellipse cx={37 + (idx % 2)} cy={y + 2} rx="4" ry="3" transform={`rotate(24 37 ${y + 2})`} fill={color} fillOpacity={petalOpacity} />
          </g>
        ))}
        <ellipse cx="32" cy="11" rx="3.5" ry="4.5" fill={color} fillOpacity={petalOpacity} />
      </svg>
    );
  }

  if (kind === 'rose' || kind === 'peony') {
    const outerCount = kind === 'peony' ? 8 : 6;
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 58V35" stroke="#8FB399" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M32 48C25 46 21 41 21 37C27 38 31 42 32 48Z" fill="#8FB399" fillOpacity="0.82" />
        {Array.from({ length: outerCount }, (_, i) => (
          <ellipse
            key={i}
            cx="32"
            cy="18"
            rx="7"
            ry="10"
            fill={color}
            fillOpacity={petalOpacity * 0.85}
            transform={`rotate(${(i * 360) / outerCount} 32 26)`}
          />
        ))}
        <circle cx="32" cy="26" r="8.5" fill={color} />
        <path
          d="M27 25C28 21 34 20 36 24C37 28 32 31 29 29C27 27.5 29 24 32 24.5"
          stroke="#FCF7F2"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // cherry, daisy, wildflower, lotus
  const count = kind === 'daisy' ? 10 : kind === 'lotus' ? 7 : 5;
  const rx = kind === 'daisy' ? 4.2 : 6.2;
  const ry = kind === 'daisy' ? 10.5 : 9.5;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 58V35" stroke="#8FB399" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M32 48C39 46 43 41 43 37C37 38 33 42 32 48Z" fill="#8FB399" fillOpacity="0.82" />
      {Array.from({ length: count }, (_, i) => (
        <ellipse
          key={i}
          cx="32"
          cy="17"
          rx={rx}
          ry={ry}
          fill={color}
          fillOpacity={petalOpacity}
          transform={`rotate(${(i * 360) / count} 32 26)`}
        />
      ))}
      <circle cx="32" cy="26" r="5" fill="#E5C99B" />
      <circle cx="32" cy="26" r="2.2" fill="#FCF7F2" fillOpacity="0.7" />
    </svg>
  );
}

