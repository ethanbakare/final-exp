/**
 * Every text, picture description and link of the AI Confidence case study (/work/ai-confidence).
 * Change the words between the quotes and save. \n starts a new line in a heading.
 * Word_41 means: the machine is 41% sure of this word. Below 70 it counts as very doubtful (red).
 * Pictures lie in public/images/work/confidence/.
 * The words inside the two chat phones that move are not here: they are in public/work/confidence/chat-phone.js.
 */
const screen = { width: 786, height: 1528 };

export const confidence = {
  tabTitle: 'AI Confidence case study',
  phoneClock: '9:41',

  opening: {
    title: 'AI Confidence',
    lead: 'Speech-to-text that underlines the words it may have misheard, so you can catch them before you press send.',
    state: 'Personal experiment, started in 2025',
    link: { text: 'Try it live', href: '/ai-confidence-tracker' },
    answers: [
      { title: 'What I noticed', text: 'Mistype a word and it gets underlined. Say one the machine mishears, and nothing tells you.' },
      { title: 'What I was looking for', text: 'A way to see where the machine had doubts, right there in the message.' },
      { title: 'What I decided', text: 'Underline only the words it doubts. What to change, if anything, stays up to you.' },
    ],
  },

  wrong: {
    title: 'The wrong word\nlooks right',
    text: ['The machine’s guess is a real word, spelled correctly, so your eye slides over it. Say Worcester out loud, and see where you end up.'],
    picture: {
      ...screen,
      light: 'sent-light.webp',
      dark: 'sent-dark.webp',
      description: 'ChatGPT with the message: Find me a hotel in Wooster for Friday night. The answer is about Wooster, Ohio',
    },
    noteSmall: 'What was said out loud',
    note: { before: 'Find me a hotel in ', word: 'Worcester', after: ' for Friday night' },
  },

  knew: {
    title: 'The machine\nalready knew',
    text: ['The speech model scores every word: how sure it is that it heard you right. Those scores usually stay hidden.'],
    scores: 'Find_98 me_99 a_97 hotel_98 in_96 Wooster_41 for_97 Friday_95',
  },

  first: {
    title: 'My first design coloured everything',
    text: ['Everything had a colour, so nothing stood out. Thirteen days later, only the doubtful words had a line.'],
    picture: {
      file: 'first.webp',
      width: 716,
      height: 790,
      description: 'The result in the first design: every word of the sentence on a green, yellow or red block, then a list with greenhouse, 42%, and a legend',
    },
    caption: 'The first design, 17 May 2025',
    keptSentence: 'please_97 water_97 the_97 ferns_78 before_97 the_97 greenhouse_42 closes_97 tonight_97',
    keptCaption: 'The same sentence in the design I kept',
  },

  mark: {
    title: 'I borrowed a mark everyone can read',
    text: ['A new symbol needs explaining. This one Microsoft Word taught us long ago.'],
    typed: {
      picture: {
        ...screen,
        light: 'typed-light.webp',
        dark: 'typed-dark.webp',
        description: 'ChatGPT with a typed message. The misspelled word recieve has a red wavy line',
      },
      caption: 'Typed, and spelled wrong',
    },
    spoken: {
      description: 'A message being dictated to ChatGPT. The doubtful word Wooster gets a red line',
      caption: 'Spoken, and perhaps heard wrong',
    },
  },

  choose: {
    title: 'Tap the word, choose for yourself',
    text: ['Nothing is changed for you. The suggestion can be wrong as well, so the last word is always yours.'],
    hint: 'Try it on the phone: tap a word with a line. ',
    again: 'Start again',
  },

  doubt: {
    title: 'How much doubt is worth a line?',
    text: ['Too few lines and mistakes slip through. Too many and people stop looking. Drag to see the difference.'],
    people: [
      { letter: 'T', colour: '#1a86ff', name: 'Tom', when: 'Draft', line: 'The boiler man came this morning' },
      { letter: 'M', colour: '#7c6cf2', name: 'Maya', when: '09:41', line: 'You’re booked in for Friday' },
      { letter: 'S', colour: '#f0803c', name: 'Sam', when: 'Tue', line: 'Dinner on Thursday?' },
      { letter: 'J', colour: '#23a566', name: 'Joan', when: 'Mon', line: 'The parcel is downstairs' },
      { letter: 'L', colour: '#e0447c', name: 'Leila', when: 'Mon', line: 'Photos from the weekend' },
    ],
    to: 'To ',
    toName: 'Tom',
    message:
      'Hi_97 Tom,_96 the_99 boiler_88 man_93 came_95 this_98 morning._97 He_96 says_94 the_99 pump_66 is_92 worn_61 and_98 a_97 new_96 one_95 will_93 take_94 about_97 fifteen_57 days._91 Could_95 you_99 ask_92 the_98 landlord_93 whether_94 we_96 should_97 order_95 it_93 now_94 or_91 wait_96 for_98 his_82 usual_92 plumber?_90',
    /* what a screen reader says for a word */
    sure: '{word}, {percent}% sure',
    slider: { before: 'Underline words it’s less than ', after: '% sure of' },
    startsAt: 90,
    count: '{lines} of {all} words underlined',
  },

  end: {
    title: 'Next, a second opinion',
    text: ['When the machine is wrong and sure of it, no line appears. Next I’d ask several models, and mark where they disagree.'],
    card: 'Record something: AI flags every word it may have misheard.',
    link: { text: 'Try it with your voice', href: '/ai-confidence-tracker' },
    small:
      'ChatGPT is rebuilt here to show the idea. OpenAI had no part in it. Messages, names and scores are examples. The first design is the original code, run again with an example sentence and one fault mended, so that the result stays on screen.',
  },
};
