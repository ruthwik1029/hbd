/**
 * Editable configuration for HER.exe — The Ultimate Romantic Universe.
 *
 * HOW TO PERSONALISE:
 * 1. Voice Recording: Place your real voice recording at:
 *      public/assets/audio/voice-letter.mp3  (or .wav)
 *    If no file is placed there yet, the letter still renders gracefully
 *    with a gentle note and never blocks the experience.
 * 2. Edit any text below to customise the Voice Letter, Little Movie, or Time Capsule.
 */

export const VOICE_LETTER_CONFIG = {
  heading: 'Your Voice, Her Letter',
  subtitle: 'An envelope with a handwritten note and a space for my voice.',
  audioSrc: '/assets/audio/voice-letter.mp3',
  openEnvelopeLabel: 'Open Voice Letter',
  closeLabel: 'Close Letter',
  missingAudioNote:
    'No voice recording file has been added yet (optional: place your recording at public/assets/audio/voice-letter.mp3). The written letter is ready for you below.',
  letterGreeting: 'My dearest Kutti,',
  letterParagraphs: [
    'Even when words are written on a screen, I wanted a place where you could pause, breathe, and feel how warmly you are thought of on your 18th birthday.',
    'You bring so much gentleness, kindness, and quiet joy into my days. Whenever the distance between India and Malaysia feels long, hearing your voice or seeing your smile makes everything feel lighter.',
  ],
  letterSignoff: 'Always cheering for you, Yalini ♥',
} as const;

export const LITTLE_MOVIE_CONFIG = {
  heading: 'Our Little Movie',
  subtitle: 'Nine frames in motion—every photograph in its quiet sequence.',
  openingTitle: 'Yalini · Eighteen',
  openingSubtitle: 'Nine moments, one quiet story across the miles.',
  closingTitle: 'Happy 18th Birthday, Kutti.',
  closingSubtitle: 'Every frame is brighter because you are in it.',
  slideDurationMs: 4200,
} as const;

export const TIME_CAPSULE_CONFIG = {
  heading: 'A Letter From Today',
  subtitle: 'A birthday time capsule sealed on your 18th birthday.',
  birthdayDateLabel: '1 December 2026 · 18th Birthday',
  todayMessageHeading: 'Written on Your 18th Birthday',
  todayMessage:
    'Today you turn eighteen, Kutti. I hope you look back at this day and remember how sweet, kind, understanding, and deeply appreciated you are—not just for a milestone, but for every ordinary day you make brighter.',
  nineteenthHeading: 'A Note for Your 19th Birthday',
  nineteenthNote:
    'Happy 19th Birthday in advance, Yalini. May the year between eighteen and nineteen have been gentle to your heart, full of laughter, and kind to every dream you carried.',
  nineteenthUnlockDateLabel: '1 December 2027',
  limitationNote:
    'Local keepsake: saved in your browser storage only. Frontend date toggles are a playful presentation and not a cryptographic lock.',
} as const;

export const BOUQUET_FLOWER_NOTES: Record<string, string> = {
  'red-rose': 'Classic, warm, and deeply cherished—just like you.',
  'blush-rose': 'Softness and grace in every single petal.',
  'white-rose': 'Pure, gentle, and effortlessly lovely.',
  'champagne-rose': 'Golden warmth for your 18th birthday.',
  'burgundy-rose': 'Deep affection that distance never fades.',
  'pink-tulip': 'A sweet smile tucked into a spring bloom.',
  'white-tulip': 'Calm, sincere, and quietly radiant.',
  'red-tulip': 'Bright joy for my favourite person.',
  'yellow-tulip': 'Sunshine for every ordinary afternoon.',
  'purple-tulip': 'A little wonder for your 18th year.',
  'pink-peony': 'Lush, soft, and full of celebration.',
  'white-peony': 'Gentle beauty that lights up the room.',
  'coral-peony': 'Warmth and laughter in full bloom.',
  'white-lily': 'Elegant poise and a kind heart.',
  'pink-carnation': 'Affectionate and endlessly adorable, Kutti.',
  'babys-breath': 'Tiny clouds of happiness around every memory.',
  daisy: 'Simple, bright, and genuinely sweet.',
  hydrangea: 'Grateful for every moment we share.',
  'cherry-blossom': 'Delicate petals for a new chapter at eighteen.',
  eucalyptus: 'Fresh calm across India and Malaysia.',
};

