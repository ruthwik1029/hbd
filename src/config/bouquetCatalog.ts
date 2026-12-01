export type BouquetCategory =
  | 'roses'
  | 'tulips'
  | 'peonies'
  | 'lilies-carnations'
  | 'fillers-greenery';

export interface BouquetFlowerAsset {
  readonly id: string;
  readonly name: string;
  readonly category: BouquetCategory;
  readonly imagePath: string;
  readonly isFillerOrGreenery?: boolean;
  readonly defaultScale: number;
}

export type ArrangementId =
  | 'classic-rounded'
  | 'romantic-rose'
  | 'loose-garden'
  | 'premium-luxury'
  | 'minimal-elegant'
  | 'full-celebration';

export interface ArrangementOption {
  readonly id: ArrangementId;
  readonly label: string;
  readonly description: string;
}

export interface WrappingOption {
  readonly id: string;
  readonly label: string;
  readonly primaryColor: string;
  readonly foldColor: string;
  readonly accentColor: string;
  readonly pattern?: 'dots' | 'floral';
}

export interface RibbonOption {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly highlight: string;
}

export const BOUQUET_CATEGORIES: ReadonlyArray<{
  readonly id: BouquetCategory;
  readonly label: string;
}> = [
  { id: 'roses', label: 'Roses' },
  { id: 'tulips', label: 'Tulips' },
  { id: 'peonies', label: 'Peonies' },
  { id: 'lilies-carnations', label: 'Lilies & Carnations' },
  { id: 'fillers-greenery', label: 'Fillers & Greenery' },
] as const;

export const BOUQUET_FLOWERS: readonly BouquetFlowerAsset[] = [
  { id: 'red-rose', name: 'Classic Red Rose', category: 'roses', imagePath: '/assets/bouquet/roses/red-rose.png', defaultScale: 1.0 },
  { id: 'blush-rose', name: 'Blush Pink Rose', category: 'roses', imagePath: '/assets/bouquet/roses/blush-rose.png', defaultScale: 1.0 },
  { id: 'white-rose', name: 'White Rose', category: 'roses', imagePath: '/assets/bouquet/roses/white-rose.png', defaultScale: 0.98 },
  { id: 'champagne-rose', name: 'Champagne Rose', category: 'roses', imagePath: '/assets/bouquet/roses/champagne-rose.png', defaultScale: 1.0 },
  { id: 'burgundy-rose', name: 'Deep Burgundy Rose', category: 'roses', imagePath: '/assets/bouquet/roses/burgundy-rose.png', defaultScale: 1.0 },

  { id: 'pink-tulip', name: 'Pink Tulip', category: 'tulips', imagePath: '/assets/bouquet/tulips/pink-tulip.png', defaultScale: 0.96 },
  { id: 'white-tulip', name: 'White Tulip', category: 'tulips', imagePath: '/assets/bouquet/tulips/white-tulip.png', defaultScale: 0.95 },
  { id: 'red-tulip', name: 'Red Tulip', category: 'tulips', imagePath: '/assets/bouquet/tulips/red-tulip.png', defaultScale: 0.96 },
  { id: 'yellow-tulip', name: 'Yellow Tulip', category: 'tulips', imagePath: '/assets/bouquet/tulips/yellow-tulip.png', defaultScale: 0.96 },
  { id: 'purple-tulip', name: 'Purple Tulip', category: 'tulips', imagePath: '/assets/bouquet/tulips/purple-tulip.png', defaultScale: 0.96 },

  { id: 'pink-peony', name: 'Soft Pink Peony', category: 'peonies', imagePath: '/assets/bouquet/peonies/pink-peony.png', defaultScale: 1.08 },
  { id: 'white-peony', name: 'White Peony', category: 'peonies', imagePath: '/assets/bouquet/peonies/white-peony.png', defaultScale: 1.08 },
  { id: 'coral-peony', name: 'Coral Peony', category: 'peonies', imagePath: '/assets/bouquet/peonies/coral-peony.png', defaultScale: 1.08 },

  { id: 'white-lily', name: 'White Lily', category: 'lilies-carnations', imagePath: '/assets/bouquet/lilies/white-lily.png', defaultScale: 1.05 },
  { id: 'pink-carnation', name: 'Pink Carnation', category: 'lilies-carnations', imagePath: '/assets/bouquet/carnations/pink-carnation.png', defaultScale: 0.95 },

  { id: 'babys-breath', name: "Baby's Breath", category: 'fillers-greenery', imagePath: '/assets/bouquet/fillers/babys-breath.png', isFillerOrGreenery: true, defaultScale: 1.04 },
  { id: 'daisy', name: 'Daisies', category: 'fillers-greenery', imagePath: '/assets/bouquet/fillers/daisy.png', isFillerOrGreenery: true, defaultScale: 0.96 },
  { id: 'hydrangea', name: 'Hydrangea', category: 'fillers-greenery', imagePath: '/assets/bouquet/fillers/hydrangea.png', isFillerOrGreenery: true, defaultScale: 1.08 },
  { id: 'cherry-blossom', name: 'Cherry Blossom', category: 'fillers-greenery', imagePath: '/assets/bouquet/fillers/cherry-blossom.png', isFillerOrGreenery: true, defaultScale: 1.04 },
  { id: 'eucalyptus', name: 'Eucalyptus', category: 'fillers-greenery', imagePath: '/assets/bouquet/greenery/eucalyptus.png', isFillerOrGreenery: true, defaultScale: 1.12 },
] as const;

export const BOUQUET_ARRANGEMENTS: readonly ArrangementOption[] = [
  { id: 'classic-rounded', label: 'Classic Rounded', description: 'Balanced dome of overlapping blooms' },
  { id: 'romantic-rose', label: 'Romantic Rose', description: 'Tightly clustered heart-warm centerpiece' },
  { id: 'loose-garden', label: 'Loose Garden', description: 'Airy, organic stems with natural asymmetry' },
  { id: 'premium-luxury', label: 'Premium Luxury', description: 'Tall, sculpted layered florist silhouette' },
  { id: 'minimal-elegant', label: 'Minimal Elegant', description: 'Clean editorial spacing and poise' },
  { id: 'full-celebration', label: 'Full Celebration', description: 'Lush abundant 18th birthday arrangement' },
] as const;

export const BOUQUET_WRAPPINGS: readonly WrappingOption[] = [
  { id: 'soft-blush', label: 'Soft Blush', primaryColor: '#F3D4DC', foldColor: '#E5B8C4', accentColor: '#FCF7F2' },
  { id: 'ivory', label: 'Ivory', primaryColor: '#F7F1E8', foldColor: '#E6DDD0', accentColor: '#E5C99B' },
  { id: 'champagne', label: 'Champagne', primaryColor: '#EEDDC2', foldColor: '#DEC6A2', accentColor: '#FCF7F2' },
  { id: 'burgundy', label: 'Burgundy', primaryColor: '#6E2541', foldColor: '#50182E', accentColor: '#E5C99B' },
  { id: 'dusty-lavender', label: 'Dusty Lavender', primaryColor: '#D7CBE8', foldColor: '#BEAED6', accentColor: '#FCF7F2' },
  { id: 'kraft', label: 'Premium Kraft', primaryColor: '#C9A882', foldColor: '#B08D66', accentColor: '#FCF7F2' },
  { id: 'floral-wrap', label: 'Floral Wrap', primaryColor: '#F6E0E4', foldColor: '#E6C2CA', accentColor: '#8FB399', pattern: 'floral' },
  { id: 'patterned', label: 'Patterned Paper', primaryColor: '#EFE3D8', foldColor: '#D8C4B2', accentColor: '#E88CA5', pattern: 'dots' },
] as const;

export const BOUQUET_RIBBONS: readonly RibbonOption[] = [
  { id: 'satin-pink', label: 'Satin Pink', color: '#E88CA5', highlight: '#F9C9D7' },
  { id: 'deep-red', label: 'Deep Red', color: '#B8142C', highlight: '#E85D70' },
  { id: 'champagne-gold', label: 'Champagne Gold', color: '#E5C99B', highlight: '#F8EAC9' },
  { id: 'ivory', label: 'Ivory', color: '#F5EFE6', highlight: '#FFFFFF' },
  { id: 'burgundy', label: 'Burgundy', color: '#6E2541', highlight: '#9B4163' },
  { id: 'lavender', label: 'Lavender', color: '#CBB7E8', highlight: '#E8DDF8' },
] as const;

export const BOUQUET_STUDIO_COPY = {
  heading: 'A Bouquet, Just for You',
  subtitle: 'Arrange a custom luxury bouquet from photorealistic blooms, florist wrapping, and satin ribbon.',
  finalTitle: 'A bouquet, made with your own little touch.',
  finalBody:
    "I wish I could hand you these flowers myself, Kutti. Until then, here's a bouquet you created in a little world made just for you.",
  finalClosing: 'Every flower comes with a little love.',
  exportDedication: 'Made with love for Yalini — 18.',
} as const;

