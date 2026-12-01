import type { PortraitId } from '../types/experience';

export type StickerTreatment =
  | 'die-cut'
  | 'cameo'
  | 'portrait'
  | 'polaroid'
  | 'arch'
  | 'film'
  | 'scrapbook'
  | 'heart'
  | 'badge';

export type StickerAnimation = 'float' | 'sway' | 'taped' | 'drift';

export type StickerSectionId =
  | 'hero'
  | 'appreciation'
  | 'blooming-garden'
  | 'love-notes'
  | 'open-when'
  | 'scratch-reveal'
  | 'movie'
  | 'memory-garden'
  | 'universe'
  | 'bouquet'
  | 'sky-of-reasons'
  | 'gift-room'
  | 'coupons'
  | 'distance'
  | 'cake'
  | 'voice-letter'
  | 'time-capsule'
  | 'letter'
  | 'finale';

export interface StickerCollectionEntry {
  readonly id: string;
  readonly assetPath: string;
  readonly portraitId: PortraitId;
  readonly treatment: StickerTreatment;
  readonly label: string;
}

export interface YaliniStickerConfig {
  readonly id: string;
  readonly assetPath: string;
  readonly portraitId: PortraitId;
  readonly treatment: StickerTreatment;
  readonly section: StickerSectionId;
  readonly desktopSizePx: number;
  readonly mobileSizePx: number;
  readonly rotationDeg: number;
  readonly position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  readonly animation: StickerAnimation;
  readonly interactive: boolean;
  readonly hideOnMobile?: boolean;
  readonly caption: string;
}

export const YALINI_STICKER_ASSETS: Readonly<Record<PortraitId, string>> = {
  'photo-01': '/assets/stickers/sticker-01-polaroid.png',
  'photo-02': '/assets/stickers/sticker-02-cameo.png',
  'photo-03': '/assets/stickers/sticker-03-portrait.png',
  'photo-04': '/assets/stickers/sticker-04-polaroid.png',
  'photo-05': '/assets/stickers/sticker-05-cutout.png',
  'photo-06': '/assets/stickers/sticker-06-cutout.png',
  'photo-07': '/assets/stickers/sticker-07-polaroid.png',
  'photo-08': '/assets/stickers/sticker-08-portrait.png',
  'photo-09': '/assets/stickers/sticker-09-polaroid.png',
} as const;

/**
 * Full 30-sticker local PNG registry derived exclusively from Yalini's 9 original photographs.
 */
export const YALINI_STICKER_COLLECTION: readonly StickerCollectionEntry[] = [
  { id: 'st-01', assetPath: '/assets/stickers/sticker-01-polaroid.png', portraitId: 'photo-01', treatment: 'polaroid', label: 'First Encounter Polaroid' },
  { id: 'st-02', assetPath: '/assets/stickers/sticker-02-cameo.png', portraitId: 'photo-02', treatment: 'cameo', label: 'Close-Up Cameo' },
  { id: 'st-03', assetPath: '/assets/stickers/sticker-03-portrait.png', portraitId: 'photo-03', treatment: 'portrait', label: 'Playful Moment Portrait' },
  { id: 'st-04', assetPath: '/assets/stickers/sticker-04-polaroid.png', portraitId: 'photo-04', treatment: 'polaroid', label: 'Gentle Light Polaroid' },
  { id: 'st-05', assetPath: '/assets/stickers/sticker-05-cutout.png', portraitId: 'photo-05', treatment: 'die-cut', label: 'Primary Portrait Cameo' },
  { id: 'st-06', assetPath: '/assets/stickers/sticker-06-cutout.png', portraitId: 'photo-06', treatment: 'die-cut', label: 'Candid Moment Cameo' },
  { id: 'st-07', assetPath: '/assets/stickers/sticker-07-polaroid.png', portraitId: 'photo-07', treatment: 'polaroid', label: 'Night Memory Polaroid' },
  { id: 'st-08', assetPath: '/assets/stickers/sticker-08-portrait.png', portraitId: 'photo-08', treatment: 'portrait', label: 'Quiet Moment Portrait' },
  { id: 'st-09', assetPath: '/assets/stickers/sticker-09-polaroid.png', portraitId: 'photo-09', treatment: 'polaroid', label: 'Final Smile Polaroid' },

  { id: 'st-10', assetPath: '/assets/stickers/sticker-10-arch.png', portraitId: 'photo-01', treatment: 'arch', label: 'First Encounter Die-Cut Arch' },
  { id: 'st-11', assetPath: '/assets/stickers/sticker-11-film.png', portraitId: 'photo-01', treatment: 'film', label: 'Kutti 01 Film Frame' },
  { id: 'st-12', assetPath: '/assets/stickers/sticker-12-heart.png', portraitId: 'photo-02', treatment: 'heart', label: 'Close-Up Heart Frame' },
  { id: 'st-13', assetPath: '/assets/stickers/sticker-13-scrapbook.png', portraitId: 'photo-02', treatment: 'scrapbook', label: 'Favourite Smile Scrapbook' },
  { id: 'st-14', assetPath: '/assets/stickers/sticker-14-film.png', portraitId: 'photo-03', treatment: 'film', label: 'Joy 03 Film Frame' },
  { id: 'st-15', assetPath: '/assets/stickers/sticker-15-badge.png', portraitId: 'photo-03', treatment: 'badge', label: 'Playful Gold Badge' },
  { id: 'st-16', assetPath: '/assets/stickers/sticker-16-arch.png', portraitId: 'photo-04', treatment: 'arch', label: 'Blush Die-Cut Arch' },
  { id: 'st-17', assetPath: '/assets/stickers/sticker-17-scrapbook.png', portraitId: 'photo-04', treatment: 'scrapbook', label: 'Always You Scrapbook' },
  { id: 'st-18', assetPath: '/assets/stickers/sticker-18-heart.png', portraitId: 'photo-05', treatment: 'heart', label: 'Champagne Heart Portrait' },
  { id: 'st-19', assetPath: '/assets/stickers/sticker-19-film.png', portraitId: 'photo-05', treatment: 'film', label: 'Yalini 18 Film Frame' },
  { id: 'st-20', assetPath: '/assets/stickers/sticker-20-scrapbook.png', portraitId: 'photo-05', treatment: 'scrapbook', label: 'Eighteen & Radiant Scrapbook' },
  { id: 'st-21', assetPath: '/assets/stickers/sticker-21-arch.png', portraitId: 'photo-06', treatment: 'arch', label: 'Candid Die-Cut Arch' },
  { id: 'st-22', assetPath: '/assets/stickers/sticker-22-badge.png', portraitId: 'photo-06', treatment: 'badge', label: 'Candid Rose Badge' },
  { id: 'st-23', assetPath: '/assets/stickers/sticker-23-film.png', portraitId: 'photo-07', treatment: 'film', label: 'Starlight 07 Film Frame' },
  { id: 'st-24', assetPath: '/assets/stickers/sticker-24-heart.png', portraitId: 'photo-07', treatment: 'heart', label: 'Starlight Heart Frame' },
  { id: 'st-25', assetPath: '/assets/stickers/sticker-25-scrapbook.png', portraitId: 'photo-08', treatment: 'scrapbook', label: 'Softest Warmth Scrapbook' },
  { id: 'st-26', assetPath: '/assets/stickers/sticker-26-badge.png', portraitId: 'photo-08', treatment: 'badge', label: 'Quiet Moment Gold Badge' },
  { id: 'st-27', assetPath: '/assets/stickers/sticker-27-arch.png', portraitId: 'photo-08', treatment: 'arch', label: 'Quiet Moment Die-Cut Arch' },
  { id: 'st-28', assetPath: '/assets/stickers/sticker-28-heart.png', portraitId: 'photo-09', treatment: 'heart', label: 'Final Smile Heart Frame' },
  { id: 'st-29', assetPath: '/assets/stickers/sticker-29-film.png', portraitId: 'photo-09', treatment: 'film', label: 'Always 09 Film Frame' },
  { id: 'st-30', assetPath: '/assets/stickers/sticker-30-scrapbook.png', portraitId: 'photo-09', treatment: 'scrapbook', label: 'Happy 18th Kutti Scrapbook' },
] as const;

export const YALINI_STICKERS: readonly YaliniStickerConfig[] = [
  {
    id: 'stk-hero-right',
    assetPath: YALINI_STICKER_ASSETS['photo-05'],
    portraitId: 'photo-05',
    treatment: 'cameo',
    section: 'hero',
    desktopSizePx: 88,
    mobileSizePx: 58,
    rotationDeg: 6,
    position: 'bottom-right',
    animation: 'float',
    interactive: true,
    caption: 'Primary Portrait — Eighteen & radiant',
  },
  {
    id: 'stk-appreciation-left',
    assetPath: '/assets/stickers/sticker-13-scrapbook.png',
    portraitId: 'photo-02',
    treatment: 'scrapbook',
    section: 'appreciation',
    desktopSizePx: 96,
    mobileSizePx: 62,
    rotationDeg: -7,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Close-Up — My favourite smile',
  },
  {
    id: 'stk-appreciation-right',
    assetPath: '/assets/stickers/sticker-28-heart.png',
    portraitId: 'photo-09',
    treatment: 'heart',
    section: 'appreciation',
    desktopSizePx: 86,
    mobileSizePx: 56,
    rotationDeg: 7,
    position: 'bottom-right',
    animation: 'sway',
    interactive: true,
    caption: 'Final Smile — Forever favourite',
  },
  {
    id: 'stk-garden-right',
    assetPath: '/assets/stickers/sticker-16-arch.png',
    portraitId: 'photo-04',
    treatment: 'arch',
    section: 'blooming-garden',
    desktopSizePx: 90,
    mobileSizePx: 58,
    rotationDeg: 6,
    position: 'top-right',
    animation: 'sway',
    interactive: true,
    hideOnMobile: true,
    caption: 'Gentle Light — Blooming softly',
  },
  {
    id: 'stk-notes-left',
    assetPath: '/assets/stickers/sticker-25-scrapbook.png',
    portraitId: 'photo-08',
    treatment: 'scrapbook',
    section: 'love-notes',
    desktopSizePx: 92,
    mobileSizePx: 60,
    rotationDeg: -5,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Quiet Moment — Softest warmth',
  },
  {
    id: 'stk-open-when-right',
    assetPath: '/assets/stickers/sticker-21-arch.png',
    portraitId: 'photo-06',
    treatment: 'arch',
    section: 'open-when',
    desktopSizePx: 86,
    mobileSizePx: 56,
    rotationDeg: 7,
    position: 'top-right',
    animation: 'sway',
    interactive: true,
    hideOnMobile: true,
    caption: 'Candid Moment — Pure joy',
  },
  {
    id: 'stk-scratch-left',
    assetPath: '/assets/stickers/sticker-12-heart.png',
    portraitId: 'photo-02',
    treatment: 'heart',
    section: 'scratch-reveal',
    desktopSizePx: 84,
    mobileSizePx: 56,
    rotationDeg: -6,
    position: 'bottom-left',
    animation: 'float',
    interactive: true,
    hideOnMobile: true,
    caption: 'Close-Up — Sweetest secret',
  },
  {
    id: 'stk-memory-garden-right',
    assetPath: '/assets/stickers/sticker-11-film.png',
    portraitId: 'photo-01',
    treatment: 'film',
    section: 'memory-garden',
    desktopSizePx: 98,
    mobileSizePx: 66,
    rotationDeg: 5,
    position: 'top-right',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'First Encounter — Where it began',
  },
  {
    id: 'stk-movie-left',
    assetPath: '/assets/stickers/sticker-19-film.png',
    portraitId: 'photo-05',
    treatment: 'film',
    section: 'movie',
    desktopSizePx: 98,
    mobileSizePx: 64,
    rotationDeg: -5,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Yalini · 18 — Our little reel',
  },
  {
    id: 'stk-movie-right',
    assetPath: '/assets/stickers/sticker-29-film.png',
    portraitId: 'photo-09',
    treatment: 'film',
    section: 'movie',
    desktopSizePx: 94,
    mobileSizePx: 60,
    rotationDeg: 6,
    position: 'bottom-right',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Always · 09 — Brightest ending',
  },
  {
    id: 'stk-universe-left',
    assetPath: '/assets/stickers/sticker-24-heart.png',
    portraitId: 'photo-07',
    treatment: 'heart',
    section: 'universe',
    desktopSizePx: 88,
    mobileSizePx: 58,
    rotationDeg: -6,
    position: 'top-left',
    animation: 'float',
    interactive: true,
    hideOnMobile: true,
    caption: 'Night Memory — Starlight warmth',
  },
  {
    id: 'stk-bouquet-right',
    assetPath: '/assets/stickers/sticker-20-scrapbook.png',
    portraitId: 'photo-05',
    treatment: 'scrapbook',
    section: 'bouquet',
    desktopSizePx: 94,
    mobileSizePx: 60,
    rotationDeg: 7,
    position: 'top-right',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Eighteen & Radiant — Flowers for you',
  },
  {
    id: 'stk-sky-left',
    assetPath: '/assets/stickers/sticker-23-film.png',
    portraitId: 'photo-07',
    treatment: 'film',
    section: 'sky-of-reasons',
    desktopSizePx: 94,
    mobileSizePx: 60,
    rotationDeg: -5,
    position: 'top-left',
    animation: 'sway',
    interactive: true,
    hideOnMobile: true,
    caption: 'Starlight · 07 — Every reason',
  },
  {
    id: 'stk-gift-right',
    assetPath: '/assets/stickers/sticker-15-badge.png',
    portraitId: 'photo-03',
    treatment: 'badge',
    section: 'gift-room',
    desktopSizePx: 84,
    mobileSizePx: 56,
    rotationDeg: 6,
    position: 'top-right',
    animation: 'float',
    interactive: true,
    hideOnMobile: true,
    caption: 'Playful Moment — Little gift badge',
  },
  {
    id: 'stk-coupons-left',
    assetPath: '/assets/stickers/sticker-17-scrapbook.png',
    portraitId: 'photo-04',
    treatment: 'scrapbook',
    section: 'coupons',
    desktopSizePx: 92,
    mobileSizePx: 60,
    rotationDeg: -6,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Always You — Redeemable anytime',
  },
  {
    id: 'stk-distance-right',
    assetPath: '/assets/stickers/sticker-26-badge.png',
    portraitId: 'photo-08',
    treatment: 'badge',
    section: 'distance',
    desktopSizePx: 86,
    mobileSizePx: 58,
    rotationDeg: 5,
    position: 'top-right',
    animation: 'float',
    interactive: true,
    caption: 'Quiet Moment — India to Malaysia',
  },
  {
    id: 'stk-cake-left',
    assetPath: '/assets/stickers/sticker-30-scrapbook.png',
    portraitId: 'photo-09',
    treatment: 'scrapbook',
    section: 'cake',
    desktopSizePx: 96,
    mobileSizePx: 64,
    rotationDeg: -7,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Happy 18th, Kutti — Birthday wish',
  },
  {
    id: 'stk-voice-right',
    assetPath: '/assets/stickers/sticker-22-badge.png',
    portraitId: 'photo-06',
    treatment: 'badge',
    section: 'voice-letter',
    desktopSizePx: 84,
    mobileSizePx: 56,
    rotationDeg: 5,
    position: 'top-right',
    animation: 'sway',
    interactive: true,
    hideOnMobile: true,
    caption: 'Candid Moment — Spoken with love',
  },
  {
    id: 'stk-capsule-left',
    assetPath: '/assets/stickers/sticker-10-arch.png',
    portraitId: 'photo-01',
    treatment: 'arch',
    section: 'time-capsule',
    desktopSizePx: 88,
    mobileSizePx: 58,
    rotationDeg: -5,
    position: 'top-left',
    animation: 'sway',
    interactive: true,
    hideOnMobile: true,
    caption: 'First Encounter — Sealed in time',
  },
  {
    id: 'stk-letter-right',
    assetPath: '/assets/stickers/sticker-18-heart.png',
    portraitId: 'photo-05',
    treatment: 'heart',
    section: 'letter',
    desktopSizePx: 86,
    mobileSizePx: 58,
    rotationDeg: 6,
    position: 'top-right',
    animation: 'float',
    interactive: true,
    hideOnMobile: true,
    caption: 'Primary Portrait — Sealed with love',
  },
  {
    id: 'stk-finale-left',
    assetPath: '/assets/stickers/sticker-14-film.png',
    portraitId: 'photo-03',
    treatment: 'film',
    section: 'finale',
    desktopSizePx: 96,
    mobileSizePx: 62,
    rotationDeg: -8,
    position: 'top-left',
    animation: 'taped',
    interactive: true,
    hideOnMobile: true,
    caption: 'Playful Moment — Brightest celebration',
  },
  {
    id: 'stk-finale-right',
    assetPath: '/assets/stickers/sticker-27-arch.png',
    portraitId: 'photo-08',
    treatment: 'arch',
    section: 'finale',
    desktopSizePx: 92,
    mobileSizePx: 60,
    rotationDeg: 7,
    position: 'bottom-right',
    animation: 'sway',
    interactive: true,
    caption: 'Quiet Moment — Eighteen looks beautiful on you',
  },
] as const;

export function getStickersForSection(section: StickerSectionId): readonly YaliniStickerConfig[] {
  return YALINI_STICKERS.filter((item) => item.section === section);
}

export function getStickerCollectionByIds(
  ids: readonly string[],
): readonly StickerCollectionEntry[] {
  return ids
    .map((id) => YALINI_STICKER_COLLECTION.find((entry) => entry.id === id))
    .filter((entry): entry is StickerCollectionEntry => Boolean(entry));
}

const preloadedUrls = new Set<string>();

/**
 * Lightweight, idempotent image preloader for sticker compositions.
 */
export function preloadStickerAssets(paths: readonly string[]): void {
  if (typeof Image === 'undefined') return;
  for (const path of paths) {
    if (preloadedUrls.has(path)) continue;
    preloadedUrls.add(path);
    const img = new Image();
    img.src = path;
  }
}
