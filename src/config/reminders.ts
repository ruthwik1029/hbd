export type ReminderCardStyle =
  | 'handwritten'
  | 'paper'
  | 'envelope'
  | 'flower'
  | 'polaroid'
  | 'token';

export interface ReminderItem {
  readonly id: string;
  readonly number: string;
  readonly heading: string;
  readonly message: string;
  readonly supportingMessage: string;
  readonly footnote: string;
  readonly accent: 'rose' | 'champagne' | 'peach' | 'lavender' | 'sage' | 'blush';
  readonly tiltDeg: number;
  readonly cardStyle: ReminderCardStyle;
  readonly stickerId: string;
}

export const REMINDERS_CONFIG = {
  heading: 'Little Things I Want You to Remember',
  subtitle: 'Tap any note to unfold a second little message, tuck it into your favourites, or shuffle for a surprise.',
  finalRevealTitle: 'You Explored So Many Little Reminders',
  finalRevealMessage:
    'No matter how busy or quiet a day feels, Kutti, please carry this with you: you are deeply appreciated, endlessly cared for, and never alone.',
  finalRevealSubNote: 'Every little reminder here was written thinking of your smile.',
  items: [
    {
      id: 'note-01',
      number: '01',
      heading: 'A tiny truth',
      message: "A little reminder: you are someone's favourite notification.",
      supportingMessage: 'Even a two-word message from you can turn an ordinary hour into the best part of my day.',
      footnote: 'Every single time',
      accent: 'rose',
      tiltDeg: -1.4,
      cardStyle: 'handwritten',
      stickerId: 'st-02',
    },
    {
      id: 'note-02',
      number: '02',
      heading: 'For your smile',
      message: 'Your smile deserves its own little corner of the universe.',
      supportingMessage: 'Keep smiling, Kutti — it is effortlessly brighter than any screen.',
      footnote: 'Brightest thing',
      accent: 'champagne',
      tiltDeg: 1.2,
      cardStyle: 'polaroid',
      stickerId: 'st-13',
    },
    {
      id: 'note-03',
      number: '03',
      heading: 'Always you',
      message: 'Please never stop being your lovely, adorable self.',
      supportingMessage: 'You are doing better than you think, and who you are is already more than enough.',
      footnote: 'Never change, Kutti',
      accent: 'peach',
      tiltDeg: -0.9,
      cardStyle: 'envelope',
      stickerId: 'st-03',
    },
    {
      id: 'note-04',
      number: '04',
      heading: 'Everyday magic',
      message: 'You make ordinary moments feel a little more special.',
      supportingMessage: 'Your warmth turns simple conversations into memories worth keeping.',
      footnote: 'Softest warmth',
      accent: 'lavender',
      tiltDeg: 1.5,
      cardStyle: 'paper',
      stickerId: 'st-16',
    },
    {
      id: 'note-05',
      number: '05',
      heading: 'Across the miles',
      message: "Distance is measured in kilometres. Love doesn't work that way.",
      supportingMessage: 'Between India and Malaysia, you are still the closest person to my heart.',
      footnote: 'India · Malaysia',
      accent: 'sage',
      tiltDeg: -1.1,
      cardStyle: 'token',
      stickerId: 'st-26',
    },
    {
      id: 'note-06',
      number: '06',
      heading: 'Today’s wish',
      message: 'I hope today gives you a hundred reasons to laugh and smile.',
      supportingMessage: 'Your happiness matters so much — celebrate yourself gently today.',
      footnote: 'Happy Birthday',
      accent: 'blush',
      tiltDeg: 1.0,
      cardStyle: 'flower',
      stickerId: 'st-20',
    },
    {
      id: 'note-07',
      number: '07',
      heading: 'What you deserve',
      message: 'You deserve flowers, kindness, happiness and the softest days.',
      supportingMessage: 'Be gentle with yourself, Kutti. You deserve every bit of kindness you give to others.',
      footnote: 'Always and more',
      accent: 'rose',
      tiltDeg: 1.3,
      cardStyle: 'flower',
      stickerId: 'st-12',
    },
    {
      id: 'note-08',
      number: '08',
      heading: 'A little art',
      message: 'If being sweet were an art, Kutti, you would be a masterpiece.',
      supportingMessage: 'Never forget how special and irreplaceable your heart is.',
      footnote: '100% true',
      accent: 'champagne',
      tiltDeg: -1.5,
      cardStyle: 'polaroid',
      stickerId: 'st-18',
    },
    {
      id: 'note-09',
      number: '09',
      heading: 'Remember this',
      message: 'You are allowed to be celebrated, spoiled and appreciated.',
      supportingMessage: 'Remember to celebrate your little victories too, not only the big milestones.',
      footnote: 'Especially today',
      accent: 'peach',
      tiltDeg: 0.8,
      cardStyle: 'envelope',
      stickerId: 'st-22',
    },
    {
      id: 'note-10',
      number: '10',
      heading: 'Your heart',
      message: 'You have the prettiest kind of heart — soft, humble, and rare.',
      supportingMessage: 'You are appreciated more than you probably ever realise.',
      footnote: 'Always cherished',
      accent: 'lavender',
      tiltDeg: -1.0,
      cardStyle: 'handwritten',
      stickerId: 'st-25',
    },
    {
      id: 'note-11',
      number: '11',
      heading: 'On quiet days',
      message: 'One bad day does not define you — take a little rest when you need it.',
      supportingMessage: 'Please take care of yourself, drink water, and let softer hours find you.',
      footnote: 'Be gentle',
      accent: 'sage',
      tiltDeg: 1.1,
      cardStyle: 'paper',
      stickerId: 'st-08',
    },
    {
      id: 'note-12',
      number: '12',
      heading: 'Keep believing',
      message: 'Keep believing in yourself — I am always cheering for you.',
      supportingMessage: 'Always remember that you matter, today at eighteen and every year ahead.',
      footnote: 'Always in your corner',
      accent: 'blush',
      tiltDeg: -0.8,
      cardStyle: 'token',
      stickerId: 'st-28',
    },
    {
      id: 'note-13',
      number: '13',
      heading: 'Be proud',
      message: 'Be proud of how far you have come and how kindly you grew.',
      supportingMessage: 'Every quiet step you took brought you here, and eighteen looks wonderful on you.',
      footnote: 'Proud of you',
      accent: 'champagne',
      tiltDeg: 1.2,
      cardStyle: 'polaroid',
      stickerId: 'st-30',
    },
    {
      id: 'note-14',
      number: '14',
      heading: 'Don’t forget',
      message: "Don't forget to laugh — your laughter is my favourite sound.",
      supportingMessage: 'Whenever life gets serious, leave a little room for joy and silliness.',
      footnote: 'Pure joy',
      accent: 'rose',
      tiltDeg: -1.3,
      cardStyle: 'handwritten',
      stickerId: 'st-15',
    },
  ] satisfies readonly ReminderItem[],
} as const;

