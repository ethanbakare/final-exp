/**
 * Every text of the About page (/about). Change the words between the quotes and save.
 * The three cards stand in the order of the stickers: computer, green tag, record.
 * `colour` is the colour of the small labels in the card.
 * The words drawn on the stickers themselves ("Who I am", "What I'm looking for", "My Story") are pictures.
 */
export type Card = {
  sticker: string;
  bubble: string;
  colour: string;
  title: string;
  lead: string;
  parts: { label?: string; text: string }[];
};

export const about = {
  tabTitle: 'About Ethan',
  name: 'I’m Ethan,',
  /** In two halves: the space between them is drawn by hand, the serif's own is too narrow after the r. */
  nameGrey: ['a designer', 'who builds'],
  face: 'Ethan',
  cardName: 'About Ethan',
  close: 'Close',
  previous: 'Previous sticker',
  next: 'Next sticker',
  hello: 'Say hello',

  cards: [
    {
      sticker: 'Who I am',
      bubble: 'A bit about me',
      colour: '#f3b765',
      title: 'Who I am',
      lead: 'I design the thing, then I make it work. Some questions can only be answered by trying.',
      parts: [
        { label: 'Before', text: 'Brand design for startups since 2018. Then a master’s in AI, to see how it works underneath.' },
        { label: 'Now', text: 'My own apps, and founding designer at Comicwox, a platform for African comics.' },
      ],
    },
    {
      sticker: 'What I’m looking for',
      bubble: 'Role preferences',
      colour: '#4fd79b',
      title: 'Ideal role',
      lead: 'A team building with AI, where I can design it and build it too.',
      parts: [
        { text: 'A fast team that values creativity and solving real problems.' },
        { text: 'Room to act on ideas, and to keep learning.' },
      ],
    },
    {
      sticker: 'My story',
      bubble: 'Reason for this website',
      colour: '#9db6ff',
      title: 'My story',
      lead: 'You don’t need permission to build your ideas. Forget someday, embrace now.',
      parts: [
        { label: 'How I work', text: 'Big change doesn’t need grand gestures. I start small, because every expert was once a beginner.' },
        { label: 'The question I keep asking', text: 'Software can now think. What should using it feel like?' },
      ],
    },
  ] as Card[],
};
