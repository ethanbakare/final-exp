/**
 * Every text, picture description and link of the About page (/about).
 * Change the words between the quotes and save.
 * In a question, the word between two * is the one that gets the orange line.
 * Pictures lie in public/images/work/about/.
 */
export const about = {
  tabTitle: 'About Ethan',

  opening: {
    title: 'Software can now think.',
    titleGrey: 'What should using it feel like?',
    photo: { file: 'me.webp', width: 395, height: 395, description: 'Ethan' },
    introBold: 'I’m Ethan, a designer who builds.',
    intro: 'Some questions can only be answered by building something and trying it.',
  },

  questions: {
    title: 'Most of what I build starts with a question I couldn’t ignore',
    listName: 'The questions',
    swipeName: 'The questions, swipe for more',
    phoneClock: '9:41',
    list: [
      {
        id: 'trace',
        question: 'My bank knows what I spent. Why not what I *bought*?',
        answer: 'A spending journal you talk to. It remembers the milk.',
        linkText: 'See Trace',
        link: '/work/trace',
        picture: {
          file: 'q-trace.webp',
          width: 858,
          height: 1857,
          description: 'Trace: a week of purchases, item by item, with one price marked as missing',
        },
      },
      {
        id: 'conf',
        question: 'How would you know which word the machine *misheard*?',
        answer: 'Speech-to-text that underlines the words it isn’t sure of, before you press send.',
        linkText: 'See AI Confidence',
        link: '/work/ai-confidence',
        picture: {
          file: 'q-conf.webp',
          width: 628,
          height: 800,
          description: 'please water the ferns before the greenhouse closes tonight. The words ferns and greenhouse are underlined',
        },
      },
      {
        id: 'clip',
        question: 'Where does a voice note go when the upload *fails*?',
        answer: 'Too often, nowhere. Clipstream saves first, and sends second.',
        linkText: 'See Clipstream',
        link: '/work/clipstream',
        picture: {
          file: 'q-note.webp',
          width: 880,
          height: 880,
          description: 'A voice note in ChatGPT: offline, saved, waiting for the connection',
        },
      },
      {
        id: 'voice',
        question: 'What does a machine look like while it *listens*?',
        answer: 'Shapes that move with your voice, so you know you’re heard.',
        linkText: 'See Voice library',
        link: '/voiceinterface/realtime',
        picture: {
          file: 'q-voice.webp',
          width: 513,
          height: 355,
          description: 'A soft red ring, one of the shapes that move with a voice',
        },
      },
      {
        id: 'ollama',
        question: 'Can a llama explain *open source*?',
        answer: 'I drew Ollama’s llama trying to, as a love letter. Their team wrote back.',
        linkText: 'See Ollama',
        link: '/ollama',
        picture: {
          file: 'q-ollama.webp',
          width: 1000,
          height: 1000,
          description: 'Drawing: a llama leaning back with a drink. LLM: thinking. Me: let him cook',
        },
      },
    ],
  },

  path: {
    title: 'The question kept changing',
    steps: [
      { when: 'Since 2018', question: 'What should it look like?', text: 'Brand design for startups.' },
      { when: '2020', question: 'How does it work underneath?', text: 'A master’s in AI.' },
      { when: 'Now', question: 'What should using it feel like?', text: 'Building my own apps, and founding designer at Comicwox, a platform for African comics.' },
    ],
  },

  habits: {
    title: 'I like pulling things apart until they make sense',
    receipt: {
      picture: {
        file: 'receipt.webp',
        width: 992,
        height: 846,
        description: 'A made-up receipt photographed at an angle, one line marked: bread, 1.20',
      },
      noteSmall: 'The first model read',
      note: 'Bread, £2.00',
      title: 'Nobody uses things in perfect conditions.',
      text: 'I kept receipts until the ink faded, to see if Trace could still read them.',
    },
    rebuild: {
      picture: {
        file: 'after.webp',
        width: 780,
        height: 637,
        description: 'Clipstream lists a recording as blocked by VPN, and keeps it',
      },
      title: 'It looked finished. I rebuilt everything underneath.',
      text: 'Every fix to Clipstream uncovered another problem. So I kept the look, and started again inside.',
    },
  },

  end: {
    title: 'So, what should using it feel like?',
    titleGrey: 'If you’re working on that too, let’s talk.',
    button: 'Say hello',
  },
};
