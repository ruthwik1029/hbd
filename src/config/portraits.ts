import type { PortraitAsset, PortraitId } from '../types/experience';

const PORTRAIT_BASE_PATH = '/assets/portrait';

function buildPortraitPath(filename: string): string {
  return `${PORTRAIT_BASE_PATH}/${filename}`;
}

export const PORTRAIT_COLLECTION: readonly PortraitAsset[] = [
  {
    id: 'photo-01',
    index: 1,
    code: '01',
    title: 'First Encounter',
    subtitle: 'Initial frame in the archive',
    memoryNote: 'Before the noise, a quiet recognition.',
    filename: 'photo-01-first-encounter.jpg',
    path: buildPortraitPath('photo-01-first-encounter.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.14, brightness: 0.02, gamma: 0.96 },
  },
  {
    id: 'photo-02',
    index: 2,
    code: '02',
    title: 'Close Up',
    subtitle: 'Intimate focal study',
    memoryNote: 'Every line held in stillness.',
    filename: 'photo-02-close-up.jpg',
    path: buildPortraitPath('photo-02-close-up.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.16, brightness: 0.01, gamma: 0.94 },
  },
  {
    id: 'photo-03',
    index: 3,
    code: '03',
    title: 'Playful Moment',
    subtitle: 'Unscripted kinetic expression',
    memoryNote: 'Light caught mid-laughter.',
    filename: 'photo-03-playful-moment.jpg',
    path: buildPortraitPath('photo-03-playful-moment.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.12, brightness: 0.02, gamma: 0.98 },
  },
  {
    id: 'photo-04',
    index: 4,
    code: '04',
    title: 'Monochrome Memory',
    subtitle: 'Tonal contrast study',
    memoryNote: 'Shadow and ivory in conversation.',
    filename: 'photo-04-monochrome-memory.jpg',
    path: buildPortraitPath('photo-04-monochrome-memory.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.2, brightness: 0.0, gamma: 0.95 },
  },
  {
    id: 'photo-05',
    index: 5,
    code: '05',
    title: 'Primary Portrait',
    subtitle: 'Canonical reference subject',
    memoryNote: 'The frame where everything returns.',
    filename: 'photo-05-primary-portrait.jpg',
    path: buildPortraitPath('photo-05-primary-portrait.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: true,
    processing: { contrast: 1.18, brightness: 0.02, gamma: 0.93 },
  },
  {
    id: 'photo-06',
    index: 6,
    code: '06',
    title: 'Candid Moment',
    subtitle: 'Fleeting ambient capture',
    memoryNote: 'Unguarded warmth in passing.',
    filename: 'photo-06-candid-moment.jpg',
    path: buildPortraitPath('photo-06-candid-moment.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.15, brightness: 0.03, gamma: 0.96 },
  },
  {
    id: 'photo-07',
    index: 7,
    code: '07',
    title: 'Night Memory',
    subtitle: 'Low-key nocturnal light',
    memoryNote: 'Soft highlights emerging from dark.',
    filename: 'photo-07-night-memory.jpg',
    path: buildPortraitPath('photo-07-night-memory.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.22, brightness: 0.05, gamma: 0.88 },
  },
  {
    id: 'photo-08',
    index: 8,
    code: '08',
    title: 'Quiet Moment',
    subtitle: 'Stillness before motion',
    memoryNote: 'Silence written in luminance.',
    filename: 'photo-08-quiet-moment.jpg',
    path: buildPortraitPath('photo-08-quiet-moment.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.16, brightness: 0.02, gamma: 0.95 },
  },
  {
    id: 'photo-09',
    index: 9,
    code: '09',
    title: 'Final Smile',
    subtitle: 'Closing sequence frame',
    memoryNote: 'An afterimage that lingers.',
    filename: 'photo-09-final-smile.jpg',
    path: buildPortraitPath('photo-09-final-smile.jpg'),
    dimensions: { width: 1280, height: 720 },
    orientation: 'landscape',
    isPrimary: false,
    processing: { contrast: 1.15, brightness: 0.02, gamma: 0.96 },
  },
] as const;

export const PRIMARY_PORTRAIT_ID: PortraitId = 'photo-05';

export function getPrimaryPortrait(): PortraitAsset {
  const primary = PORTRAIT_COLLECTION.find((item) => item.isPrimary);
  if (!primary) {
    throw new Error('Primary portrait (photo-05) is missing from PORTRAIT_COLLECTION.');
  }
  return primary;
}

export function getPortraitById(id: PortraitId): PortraitAsset {
  const found = PORTRAIT_COLLECTION.find((item) => item.id === id);
  return found ?? getPrimaryPortrait();
}

export function getAdjacentPortraitId(
  currentId: PortraitId,
  direction: 'prev' | 'next',
): PortraitId {
  const currentIndex = PORTRAIT_COLLECTION.findIndex((item) => item.id === currentId);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;
  const delta = direction === 'next' ? 1 : -1;
  const nextIndex =
    (safeIndex + delta + PORTRAIT_COLLECTION.length) % PORTRAIT_COLLECTION.length;
  return PORTRAIT_COLLECTION[nextIndex].id;
}
