export interface GardenFlowerItem {
  readonly id: string;
  readonly name: string;
  readonly kind: 'rose' | 'cherry' | 'tulip' | 'daisy' | 'wildflower' | 'peony' | 'lavender' | 'lotus';
  readonly color: string;
  readonly note: string;
}

export const BLOOMING_GARDEN = {
  heading: 'Little Flowers, Little Feelings',
  subtitle: 'Tap each flower to watch it bloom and tuck it into your birthday bouquet.',
  completionMessage:
    "I wish I could hand you these flowers myself. Until then, here's a little garden made just for you.",
  flowers: [
    {
      id: 'flower-rose',
      name: 'Velvet Rose',
      kind: 'rose',
      color: '#E88CA5',
      note: 'You have the prettiest kind of heart.',
    },
    {
      id: 'flower-cherry',
      name: 'Cherry Blossom',
      kind: 'cherry',
      color: '#F7C5D2',
      note: 'A little flower for the sweetest girl.',
    },
    {
      id: 'flower-tulip',
      name: 'Peach Tulip',
      kind: 'tulip',
      color: '#F6B89E',
      note: 'Your kindness makes everything softer.',
    },
    {
      id: 'flower-daisy',
      name: 'Ivory Daisy',
      kind: 'daisy',
      color: '#FCF7F2',
      note: 'You deserve beautiful things, Kutti.',
    },
    {
      id: 'flower-wildflower',
      name: 'Lavender Wildflower',
      kind: 'wildflower',
      color: '#CBB7E8',
      note: 'Never stop being this wonderfully you.',
    },
    {
      id: 'flower-peony',
      name: 'Coral Peony',
      kind: 'peony',
      color: '#EE8F7D',
      note: 'A flower for every reason I adore you.',
    },
    {
      id: 'flower-lavender',
      name: 'Garden Sprig',
      kind: 'lavender',
      color: '#B8A6E0',
      note: 'Your gentle presence brings so much calm.',
    },
    {
      id: 'flower-lotus',
      name: 'Champagne Blossom',
      kind: 'lotus',
      color: '#E5C99B',
      note: 'Bright, warm, and genuinely one of a kind.',
    },
  ] satisfies readonly GardenFlowerItem[],
} as const;

export interface LittleLetterItem {
  readonly id: string;
  readonly label: string;
  readonly stamp: string;
  readonly sealColor: string;
  readonly message: string;
}

export const TWELVE_LETTERS = {
  heading: 'Twelve Little Letters, Just for You',
  subtitle: 'Open whichever envelope your heart feels like reading.',
  letters: [
    {
      id: 'letter-01',
      label: 'Open when you miss me.',
      stamp: 'INDIA ✦ MY',
      sealColor: '#E88CA5',
      message:
        "Hey, Kutti. If you're reading this because you miss me, imagine me sending you the biggest hug right now. I know distance isn't always easy, but I hope you remember that you are deeply appreciated. Take a breath, smile a little and remember that someone is very glad to have you in his life.",
    },
    {
      id: 'letter-02',
      label: 'Open when you need a smile.',
      stamp: 'SMILE · 02',
      sealColor: '#E5C99B',
      message:
        'If today feels a little quiet, remember how effortlessly you brighten other people’s days just by being yourself. Your laugh, your playful warmth, and the little ways you care are some of my favourite things in the world.',
    },
    {
      id: 'letter-03',
      label: 'Open when you feel tired.',
      stamp: 'REST · 03',
      sealColor: '#CBB7E8',
      message:
        'Slow down for a minute, Kutti. You do not have to carry everything at once. Take a deep breath, drink some water, and let yourself rest—you are allowed to pause and be gentle with yourself.',
    },
    {
      id: 'letter-04',
      label: 'Open when you forget how special you are.',
      stamp: 'HEART · 04',
      sealColor: '#F6B89E',
      message:
        'Please don’t be so hard on yourself. You have such a beautiful heart, and sometimes I wish you could see yourself through my eyes. Your kindness, sweetness and understanding make you genuinely wonderful. Never underestimate the good you bring into this world.',
    },
    {
      id: 'letter-05',
      label: 'Open when you need a little confidence.',
      stamp: 'SHINE · 05',
      sealColor: '#EE8F7D',
      message:
        'You are stronger, wiser, and more capable than you give yourself credit for. Whatever is in front of you right now, take it one steady step at a time—I believe in you completely.',
    },
    {
      id: 'letter-06',
      label: 'Open when you want to feel appreciated.',
      stamp: 'VALUE · 06',
      sealColor: '#E88CA5',
      message:
        'Every thoughtful thing you do, every patient word, every moment you listen and care—none of it goes unnoticed. Thank you for being someone who makes people feel genuinely valued.',
    },
    {
      id: 'letter-07',
      label: 'Open when you are having a difficult day.',
      stamp: 'CALM · 07',
      sealColor: '#8FB399',
      message:
        'Even rough days pass, and you never have to face them feeling alone. Keep your head up, Kutti. Better, softer hours are already on their way to you.',
    },
    {
      id: 'letter-08',
      label: 'Open when you want a little laughter.',
      stamp: 'JOY · 08',
      sealColor: '#E5C99B',
      message:
        'Official reminder that you are ridiculously adorable, slightly dangerous to my focus, and 100% the cutest person on my screen. Carry on.',
    },
    {
      id: 'letter-09',
      label: 'Open when you need a reminder of your kindness.',
      stamp: 'SOFT · 09',
      sealColor: '#F7C5D2',
      message:
        'There is a rare softness in the way you treat people. Your empathy and humble nature leave places warmer than you found them, and that is something truly beautiful about you.',
    },
    {
      id: 'letter-10',
      label: 'Open when you want to feel loved.',
      stamp: 'LOVE · 10',
      sealColor: '#E88CA5',
      message:
        'Across every kilometre between India and Malaysia, you are cherished, admired, and held very close to my heart. You mean more to me than words ever manage to fit.',
    },
    {
      id: 'letter-11',
      label: 'Open when you need a virtual hug.',
      stamp: 'HUG · 11',
      sealColor: '#F6B89E',
      message:
        'Close your eyes for three seconds and picture the warmest, longest hug. Whenever you need comfort, this one is always waiting for you.',
    },
    {
      id: 'letter-12',
      label: 'Open just because.',
      stamp: 'ALWAYS · 12',
      sealColor: '#CBB7E8',
      message:
        "No special reason. No occasion. Just because I wanted to remind you that you're adorable, you're appreciated and I'm really happy that you exist.",
    },
  ] satisfies readonly LittleLetterItem[],
} as const;

export const SCRATCH_CARD_CONTENT = {
  heading: 'A Little Secret Is Waiting for You',
  instruction: 'Use your finger or mouse to uncover your surprise.',
  fallbackButton: 'Reveal My Surprise',
  hiddenMessage:
    'Surprise, Kutti! If I could wrap up all the affection, appreciation and happiness I have for you into one little gift, I would give you the biggest one in the world. Happy Birthday, my favourite person.',
} as const;

export const CONSTELLATION_CONTENT = {
  heading: 'Our Little Universe',
  subtitle: 'Tap each star to illuminate a memory from our nine photographs.',
  completionMessage:
    'Nine little windows into a collection of memories. And somehow, every one of them makes this little universe feel more beautiful.',
  returnLabel: 'Return to Memory Garden',
} as const;

export const BOUQUET_BUILDER = {
  heading: 'A Bouquet, Just for You',
  subtitle: 'Choose your favourite blooms, colours, and ribbon to arrange your own garden.',
  completionMessage:
    "I couldn't send you a real bouquet through this screen, so I thought I'd let you create your own little garden. Every flower comes with a little affection from me.",
  flowerTypes: [
    { id: 'rose', label: 'Rose' },
    { id: 'tulip', label: 'Tulip' },
    { id: 'cherry', label: 'Cherry Blossom' },
    { id: 'daisy', label: 'Daisy' },
    { id: 'wildflower', label: 'Wildflower' },
    { id: 'leaf', label: 'Botanical Leaf' },
  ] as const,
  flowerColors: [
    { id: 'rose', label: 'Warm Rose', hex: '#E88CA5' },
    { id: 'blush', label: 'Soft Blush', hex: '#F7C5D2' },
    { id: 'peach', label: 'Peach', hex: '#F6B89E' },
    { id: 'ivory', label: 'Creamy Ivory', hex: '#FCF7F2' },
    { id: 'lavender', label: 'Lavender', hex: '#CBB7E8' },
    { id: 'sage', label: 'Botanical Sage', hex: '#8FB399' },
  ] as const,
  ribbonColors: [
    { id: 'champagne', label: 'Champagne Gold', hex: '#E5C99B' },
    { id: 'wine', label: 'Deep Wine', hex: '#8D2F52' },
    { id: 'rose', label: 'Rose Pink', hex: '#E88CA5' },
    { id: 'lavender', label: 'Lavender', hex: '#CBB7E8' },
  ] as const,
} as const;

export const SKY_REASONS_CONTENT = {
  heading: 'A Sky Full of Reasons I Appreciate You',
  subtitle: 'Tap any glowing star in the night sky to uncover a reason.',
  completionMessage:
    "I could keep finding reasons, but I think the simplest one is my favourite: I appreciate you because you're you.",
  reasons: [
    'Your kindness.',
    'Your humble nature.',
    'Your sweetness.',
    'Your understanding.',
    'Your caring heart.',
    'The way you make me feel important.',
    'Your adorable personality.',
    'Your ability to make ordinary moments feel special.',
    'Your warmth.',
    'Your beautiful smile.',
    'The comfort you bring.',
    'Your patience when things feel heavy.',
    'The gentle way you listen.',
    'How thoughtful you are in small details.',
    'Your soft, genuine laughter.',
    'The peace I feel just talking to you.',
    'How you make distance feel smaller.',
    'Simply being you.',
  ] as const,
} as const;

export interface GiftBoxItem {
  readonly id: string;
  readonly title: string;
  readonly wrapColor: string;
  readonly ribbonColor: string;
  readonly kind: 'flower' | 'compliment' | 'hug' | 'memory' | 'hearts' | 'secret';
  readonly message: string;
}

export const GIFT_ROOM_CONTENT = {
  heading: 'A Few Little Surprises',
  subtitle: 'Unwrap each box to discover what is tucked inside.',
  completionMessage:
    "Turns out the best gift isn't inside any of these boxes. It's the chance to celebrate someone as lovely as you.",
  gifts: [
    {
      id: 'gift-01',
      title: 'A Blooming Note',
      wrapColor: '#E88CA5',
      ribbonColor: '#E5C99B',
      kind: 'flower',
      message: 'A fresh rose for the girl who brings colour into every quiet day.',
    },
    {
      id: 'gift-02',
      title: 'A Hidden Compliment',
      wrapColor: '#CBB7E8',
      ribbonColor: '#FCF7F2',
      kind: 'compliment',
      message: 'You have the rarest combination of softness, grace, and genuine warmth.',
    },
    {
      id: 'gift-03',
      title: 'A Warm Embrace',
      wrapColor: '#F6B89E',
      ribbonColor: '#8D2F52',
      kind: 'hug',
      message: 'One long, unhurried virtual hug—held onto for whenever you need it.',
    },
    {
      id: 'gift-04',
      title: 'A Framed Memory',
      wrapColor: '#8FB399',
      ribbonColor: '#E5C99B',
      kind: 'memory',
      message: 'One of my favourite frames of you, bright and full of life.',
    },
    {
      id: 'gift-05',
      title: 'A Pocket of Hearts',
      wrapColor: '#EE8F7D',
      ribbonColor: '#F7C5D2',
      kind: 'hearts',
      message: 'A handful of tiny hearts, each one cheering for your happiness.',
    },
    {
      id: 'gift-06',
      title: 'The Birthday Secret',
      wrapColor: '#6E2541',
      ribbonColor: '#E5C99B',
      kind: 'secret',
      message: 'Happy Birthday, Kutti. You are deeply loved today and every day after.',
    },
  ] satisfies readonly GiftBoxItem[],
} as const;

export interface LoveCouponItem {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly message: string;
  readonly accent: string;
}

export const LOVE_COUPONS_CONTENT = {
  heading: 'A Few Little Love Coupons',
  subtitle: 'Tap any ticket to unfold it and tuck it into your collection.',
  coupons: [
    {
      id: 'coupon-01',
      code: 'KUTTI-01',
      title: 'One Unlimited Compliment',
      message: 'Redeemable anytime for an honest reminder of everything I adore about you.',
      accent: '#E88CA5',
    },
    {
      id: 'coupon-02',
      code: 'KUTTI-02',
      title: 'One Extra-Long Virtual Hug',
      message: 'Valid whenever the kilometres between India and Malaysia feel too loud.',
      accent: '#E5C99B',
    },
    {
      id: 'coupon-03',
      code: 'KUTTI-03',
      title: "One Reminder That You're Adorable",
      message: 'No expiry date. Because you really are, even when you pretend not to notice.',
      accent: '#F6B89E',
    },
    {
      id: 'coupon-04',
      code: 'KUTTI-04',
      title: 'One Little Happiness Boost',
      message: 'Good for a warm message and a reason to smile on any ordinary afternoon.',
      accent: '#CBB7E8',
    },
    {
      id: 'coupon-05',
      code: 'KUTTI-05',
      title: 'One Enthusiastic Appreciation Speech',
      message: 'Completely unnecessary, slightly dramatic, and 100% sincere about how wonderful you are.',
      accent: '#EE8F7D',
    },
    {
      id: 'coupon-06',
      code: 'KUTTI-06',
      title: 'One Reminder That Your Kindness Matters',
      message: 'For any moment you doubt how much good your gentle heart puts into the world.',
      accent: '#8FB399',
    },
    {
      id: 'coupon-07',
      code: 'KUTTI-07',
      title: 'One Imaginary Flower Delivery',
      message: 'A whole armful of roses and cherry blossoms, sent straight across the ocean.',
      accent: '#F7C5D2',
    },
    {
      id: 'coupon-08',
      code: 'KUTTI-08',
      title: 'One Birthday Girl Spoiling Pass',
      message: 'Today you get to be celebrated, appreciated, and smiled at endlessly.',
      accent: '#E5C99B',
    },
  ] satisfies readonly LoveCouponItem[],
} as const;

export const WISH_ORB_CONTENT = {
  heading: 'Make One More Wish',
  prompt: 'If you could wish for one beautiful thing for the year ahead, what would it be?',
  placeholder: 'Write your private birthday wish here…',
  submitLabel: 'Hold This Wish',
  confirmation: 'I hope life brings you closer to every beautiful thing you wished for.',
  privacyNote: 'Private to your screen — never stored or sent anywhere.',
} as const;

export const VIRTUAL_HUG_CONTENT = {
  heading: 'Sending You a Hug',
  buttonLabel: 'Tap for a Virtual Hug',
  message: 'Consider this the biggest virtual hug. Hold onto it for as long as you need, Kutti.',
} as const;

export interface HiddenDiscoveryItem {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
}

export const HIDDEN_DISCOVERIES: readonly HiddenDiscoveryItem[] = [
  { id: 'disc-hero', label: 'A tiny heart in the portrait hero', hint: 'Look near the hero portrait' },
  { id: 'disc-garden', label: 'A secret bud in the Blooming Garden', hint: 'Inside Little Flowers, Little Feelings' },
  { id: 'disc-notes', label: 'A secret pocket note in Reminders', hint: 'Inside Little Things I Want You to Remember' },
  { id: 'disc-memory', label: 'A hidden note near the Memory Garden', hint: 'Tucked beside the nine memories' },
  { id: 'disc-constellation', label: 'A secret star in Our Little Universe', hint: 'Shining in the constellation sky' },
  { id: 'disc-sky', label: 'A secret shooting star in Sky of Reasons', hint: 'Inside A Sky Full of Reasons' },
  { id: 'disc-gift', label: 'A hidden ribbon wish in the Gift Room', hint: 'Inside A Few Little Surprises' },
  { id: 'disc-cake', label: 'A sweet wish tucked beside the cake', hint: 'Near Make a Wish, Kutti' },
  { id: 'disc-letter', label: 'A tiny heart seal by the final letter', hint: 'Near the Birthday Letter' },
  { id: 'disc-finale', label: 'A celebration spark in the Birthday Finale', hint: 'Tap the finale heart' },
] as const;

export const DISCOVERY_COMPLETION_MESSAGE =
  'You found all my little surprises. But I still have a million more reasons to appreciate you.';

export const LITTLE_WORLD_SECTIONS = [
  { id: 'our-little-movie', label: 'Our Little Movie' },
  { id: 'blooming-garden', label: 'Blooming Garden' },
  { id: 'twelve-letters', label: 'Twelve Little Letters' },
  { id: 'scratch-reveal', label: 'Scratch to Reveal' },
  { id: 'our-little-universe', label: 'Our Little Universe' },
  { id: 'bouquet-builder', label: 'Build Your Bouquet' },
  { id: 'sky-of-reasons', label: 'A Sky Full of Reasons' },
  { id: 'little-gift-room', label: 'Little Gift Room' },
  { id: 'love-coupons', label: 'Love Coupons' },
  { id: 'make-one-more-wish', label: 'Make One More Wish' },
  { id: 'virtual-hug', label: 'Sending You a Hug' },
  { id: 'voice-letter', label: 'Your Voice, Her Letter' },
  { id: 'time-capsule', label: 'A Letter From Today' },
] as const;

