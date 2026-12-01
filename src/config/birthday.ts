export interface LoveNoteItem {
  readonly id: string;
  readonly number: string;
  readonly heading: string;
  readonly message: string;
  readonly footnote: string;
  readonly accent: 'rose' | 'champagne' | 'peach' | 'lavender' | 'sage' | 'blush';
  readonly tiltDeg: number;
}

export const BIRTHDAY_OPENING = {
  eyebrow: 'A Birthday Universe for Yalini',
  line1: 'Hey, Kutti...',
  line2: 'Today, the world gets to celebrate someone who makes my little world so much more beautiful.',
  title: 'Happy Birthday, Yalini.',
  supporting: 'I made a little something for you. Every little detail has a piece of my heart in it.',
  ctaLabel: 'Open Your Birthday Surprise',
  skipLabel: 'Skip opening',
} as const;

export const BIRTHDAY_HERO = {
  badge: '18th Birthday Edition · Dedicated to Kutti',
  title: 'Happy 18th Birthday, Yalini',
  subtitle: 'Eighteen looks beautiful on you, Kutti — bright, warm, and endlessly cherished.',
  exploreCta: 'Explore Her Memories',
  viewPhotoCta: 'View Original Photo',
} as const;

export const BIRTHDAY_APPRECIATION = {
  heading: 'Do You Know How Special You Are?',
  eyebrow: 'For Yalini · From the Heart',
  paragraphs: [
    {
      text: 'Sometimes I wonder whether you actually realise just how special you are. Not because of one particular thing you do, but because of the kind of person you are.',
      note: 'Effortlessly wonderful',
    },
    {
      text: 'You have this incredibly sweet way of making things feel lighter. Your kindness, your softness, your understanding and the way you care are some of the things I admire most about you. You have such a beautiful heart, Kutti, and I hope you never forget that.',
      note: 'A beautiful heart',
    },
    {
      text: 'You are adorable in ways I don’t think you even notice. There is something so genuinely lovely about you. The way you carry yourself, your humble nature, your sweetness and the warmth you bring into the lives of people around you make you someone worth appreciating every single day.',
      note: 'Warmth in every room',
    },
    {
      text: 'One thing I never want you to underestimate is how much your kindness matters. Being understanding, being caring and making someone feel valued are not small things. They say so much about the person you are. And those qualities are among the reasons I feel so lucky to have you in my life.',
      note: 'Lucky to have you',
    },
    {
      text: 'I admire your gentle heart. I admire the way you make me feel like I matter. I admire how you can make distance feel a little less difficult through the love and care you show. Even with India and Malaysia between us, there is something incredibly comforting about knowing that someone as wonderful as you exists in my world.',
      note: 'India ✦ Malaysia',
    },
    {
      text: 'And today, on your birthday, I want you to receive even a little of the happiness you bring into my life.',
      note: 'Your day to shine',
    },
    {
      text: 'I hope you always see yourself with the same affection with which I see you. I hope you never doubt that you are worthy of kindness, happiness, beautiful opportunities, endless laughter and all the love this world has to offer.',
      note: 'Worthy of all the love',
    },
    {
      text: 'You deserve to be celebrated not just today, but on all the ordinary days in between too. Please keep being the sweet, humble, caring, understanding and absolutely adorable person you are.',
      note: 'Every single day',
    },
    {
      text: 'And never forget this, Kutti: you are not special because today is your birthday. Today is special because it is the day someone as wonderful as you came into this world. Happy Birthday, my favourite person.',
      note: 'My favourite person',
    },
  ],
} as const;

export const LOVE_NOTES_SECTION = {
  heading: 'Little Things I Want You to Remember',
  subtitle: 'Twelve small notes tucked into a birthday journal, just for you.',
  notes: [
    {
      id: 'note-01',
      number: '01',
      heading: 'A tiny truth',
      message: "A little reminder: you are someone's favourite notification.",
      footnote: 'Every single time',
      accent: 'rose',
      tiltDeg: -1.4,
    },
    {
      id: 'note-02',
      number: '02',
      heading: 'For your smile',
      message: 'Your smile deserves its own little corner of the universe.',
      footnote: 'Brightest thing',
      accent: 'champagne',
      tiltDeg: 1.2,
    },
    {
      id: 'note-03',
      number: '03',
      heading: 'Always you',
      message: 'Please never stop being your adorable self.',
      footnote: 'Never change, Kutti',
      accent: 'peach',
      tiltDeg: -0.9,
    },
    {
      id: 'note-04',
      number: '04',
      heading: 'Everyday magic',
      message: 'You make ordinary moments feel a little more special.',
      footnote: 'Softest warmth',
      accent: 'lavender',
      tiltDeg: 1.5,
    },
    {
      id: 'note-05',
      number: '05',
      heading: 'Across the miles',
      message: "Distance is measured in kilometres. Love doesn't work that way.",
      footnote: 'India · Malaysia',
      accent: 'sage',
      tiltDeg: -1.1,
    },
    {
      id: 'note-06',
      number: '06',
      heading: 'Today’s wish',
      message: 'I hope today gives you a hundred reasons to smile.',
      footnote: 'Happy Birthday',
      accent: 'blush',
      tiltDeg: 1.0,
    },
    {
      id: 'note-07',
      number: '07',
      heading: 'What you deserve',
      message: 'You deserve flowers, kindness, happiness and the softest days.',
      footnote: 'Always and more',
      accent: 'rose',
      tiltDeg: 1.3,
    },
    {
      id: 'note-08',
      number: '08',
      heading: 'A little art',
      message: 'If being sweet were an art, Kutti, you would be a masterpiece.',
      footnote: '100% true',
      accent: 'champagne',
      tiltDeg: -1.5,
    },
    {
      id: 'note-09',
      number: '09',
      heading: 'Remember this',
      message: 'You are allowed to be celebrated, spoiled and appreciated.',
      footnote: 'Especially today',
      accent: 'peach',
      tiltDeg: 0.8,
    },
    {
      id: 'note-10',
      number: '10',
      heading: 'Your heart',
      message: 'Never forget how much your beautiful heart matters.',
      footnote: 'So deeply valued',
      accent: 'lavender',
      tiltDeg: -1.2,
    },
    {
      id: 'note-11',
      number: '11',
      heading: 'Today’s math',
      message: 'One birthday, one very special girl, and a whole lot of love.',
      footnote: 'All for Yalini',
      accent: 'blush',
      tiltDeg: 1.1,
    },
    {
      id: 'note-12',
      number: '12',
      heading: 'One last note',
      message: 'A tiny note from me: I am really, really glad you exist.',
      footnote: 'With all my heart',
      accent: 'sage',
      tiltDeg: -0.8,
    },
  ] satisfies readonly LoveNoteItem[],
} as const;

export const DISTANCE_SECTION = {
  heading: 'Two Places. One Very Special Connection.',
  leftLabel: 'INDIA',
  rightLabel: 'MALAYSIA',
  message:
    'Different places, different skies, different everyday routines. Yet somehow, you still make the distance feel a little smaller. No matter how many kilometres sit between India and Malaysia, the affection and care we share deserve to be celebrated.',
} as const;

export const BIRTHDAY_CAKE = {
  prompt: 'Make an 18th Birthday Wish, Kutti.',
  buttonLabel: 'Blow Out the Candles',
  micLabel: 'Or Blow via Mic',
  revealedWish:
    'An entire universe has one more reason to shine today. Happy 18th Birthday, Yalini. May this new chapter bring you beautiful opportunities, genuine happiness, endless laughter and all the love your heart deserves.',
  relightLabel: 'Light Candles Again',
} as const;

export const BIRTHDAY_LETTER_UI = {
  envelopeEyebrow: 'For Yalini · Kutti',
  envelopeTitle: 'A little letter, written with a whole lot of love.',
  openButton: 'Open My Letter',
  readFullButton: 'Read Full Letter',
  replayButton: 'Replay Reveal',
  continueButton: 'Continue to Birthday Surprise',
  closeButton: 'Fold Letter',
} as const;

export const BIRTHDAY_FINALE = {
  heading: 'Happy 18th Birthday, Kutti.',
  line1: 'Eighteen looks beautiful on you, Kutti.',
  line2: 'Keep growing, keep dreaming, keep smiling and never lose that wonderfully kind heart of yours.',
  signoff: 'With all my love.',
  replayLabel: 'Replay Birthday Experience',
  memoriesLabel: 'Visit Memory Garden',
} as const;
