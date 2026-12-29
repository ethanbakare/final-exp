/**
 * Every text, picture description and link of the Trace case study (/work/trace).
 * Change the words between the quotes and save.
 * \u00a0 is a space at which a line never breaks: leave it where it stands.
 * Pictures lie in public/images/work/trace/.
 */
const screen = { width: 858, height: 1857 };

export const trace = {
  tabTitle: 'Trace case study',
  demoDescription: 'The first version of Trace: you speak, and your purchases appear, item by item',
  phoneClock: '9:41',

  opening: {
    title: 'Trace',
    lead: 'A spending journal you talk to. It lists every item, and it shows you what’s missing or doesn’t add up.',
    state: 'First version on the web. The full app, with everything below, is being built now',
    link: { text: 'Try the first version', href: '/trace' },
    answers: [
      { title: 'What I noticed', text: 'My bank knows I spent £47. It has no idea what I bought, and a few hours later neither do I.' },
      { title: 'What I was looking for', text: 'Every item, remembered while I still know it, without turning it into homework.' },
      { title: 'What I decided', text: 'Never fill a gap with a guess. Add everything up, and say so when it doesn’t match.' },
    ],
  },

  bank: {
    title: 'Your bank remembers the shop. It\u00a0forgets the milk',
    text: [
      'One line, one sum. Was it dinner for four, or washing powder and a birthday card?',
      'I didn’t want another receipt scanner. I wanted to remember.',
    ],
    phoneDescription: 'A bank app that shows only shop names and sums',
    account: 'Your account',
    payments: [
      { letter: 'C', colour: '#1a5fb4', shop: 'Corner Pantry', when: 'Today, 18:42', sum: '£47.00' },
      { letter: 'H', colour: '#7a1f3d', shop: 'Hollybush Café', when: 'Today, 12:58', sum: '£7.90' },
      { letter: 'F', colour: '#0f7b6c', shop: 'Fernway Hardware', when: 'Yesterday, 17:20', sum: '£12.50' },
      { letter: 'P', colour: '#e0701c', shop: 'Petrol station', when: 'Yesterday, 08:11', sum: '£45.00' },
    ],
    noteSmall: 'What was in the bags?',
    note: 'The bank can’t tell you',
  },

  ways: {
    title: 'Say it, or photograph it',
    text: ['It could have been automatic, like a bank feed. I kept the small effort on purpose: saying it helps you remember.'],
    buttonsName: 'Way of adding a purchase',
    list: [
      {
        id: 'say',
        button: 'Say it',
        words: '“Corner Pantry: milk for £1.35, a sourdough loaf for £2.80, eggs for £1.95 and clementines for £2.00.”',
        picture: { ...screen, file: 'rec.webp', description: 'Trace while recording: Listening, 8 seconds, stop and send' },
      },
      {
        id: 'snap',
        button: 'Photograph it',
        words: 'Check the photo before it goes. If it’s blurry, Trace says so first.',
        picture: { ...screen, file: 'photo.webp', description: 'Trace showing the photo of a receipt, with Retake and Use photo' },
      },
      {
        id: 'in',
        button: 'See it land',
        words: 'Every item, with its price, under the shop it came from.',
        picture: { ...screen, file: 'journal.webp', description: 'The journal with every item under its shop' },
      },
    ],
    caption: 'The full app I’m building now, with invented shops and purchases',
  },

  gap: {
    title: 'A gap is better than a\u00a0good guess',
    text: ['When Trace can’t read a price, it leaves a dash and asks. A gap is quick to fill. A believable mistake is one you never go back to fix.'],
    picture: { ...screen, file: 'gap.webp', description: 'The journal: wood glue has a dash instead of a price, and a line says 1 price missing, add it' },
  },

  photos: {
    title: 'Nobody takes the perfect photo',
    text: ['So I tried it from far away, at an angle, in the dark, and on receipts I’d kept until the ink faded. The totals were nearly always right, but prices landed on the wrong items. So I changed the model, and tested again.'],
    buttonsName: 'How the photo was taken',
    receiptDescription: 'A made-up receipt, photographed close up, at an angle or in the dark',
    receipt: {
      shop: 'CORNER PANTRY',
      lines: [
        ['2 MILK', '3.30'],
        ['3 APPLES', '2.00'],
        ['1 BREAD', '1.20'],
        ['1 CHICKEN THIGHS', '4.75'],
        ['1 RICE', '1.80'],
      ],
      total: ['TOTAL', '£13.05'],
    },
    shop: 'Corner Pantry',
    total: '£13.05',
    /* What was read. `wrong` is the line that is marked, counted from 1; 0 marks none. */
    list: [
      {
        id: 'flat',
        button: 'Close up',
        items: [['2×', 'Milk', '£3.30'], ['3×', 'Apples', '£2.00'], ['1×', 'Bread', '£1.20'], ['1×', 'Chicken thighs', '£4.75'], ['1×', 'Rice', '£1.80']],
        wrong: 0,
        warning: '',
        below: 'Every line read correctly',
      },
      {
        id: 'tilt',
        button: 'At an angle',
        items: [['2×', 'Milk', '£3.30'], ['3×', 'Apples', '£2.00'], ['1×', 'Bread', '£2.00'], ['1×', 'Chicken thighs', '£4.75'], ['1×', 'Rice', '£1.80']],
        wrong: 3,
        warning: 'Items come to £0.80 more than the receipt',
        below: 'The wrong line, marked by me. The warning is what Trace says now',
      },
      {
        id: 'dark',
        button: 'In the dark',
        items: [['2×', 'Milk', '£3.30'], ['3×', 'Apples', '£2.00'], ['1×', 'Bread', '£1.20'], ['1×', 'Chicken thighs', '£1.80'], ['1×', 'Rice', '£1.80']],
        wrong: 4,
        warning: '£2.95 not matched to an item · add it',
        below: 'The wrong line, marked by me. The warning is what Trace says now',
      },
    ],
    tests: [
      { receipts: 10, wrong: 7, result: '7 of 10 wrong', text: 'The first model, on ten hard photos: a price on the wrong item.' },
      { receipts: 24, wrong: 0, result: '24 of 24 right', text: 'The model Trace uses now, on hard photos it had never seen.' },
    ],
  },

  path: {
    title: 'What happens to a receipt',
    text: ['Whatever goes wrong, you can see it and fix it. Nothing quietly disappears.'],
    buttonsName: 'What happens to a receipt',
    /* Each box of the drawing has two short lines. */
    boxes: {
      taken: ['You take', 'a photo'],
      kept: ['Kept on', 'your phone'],
      check: ['Is it a', 'receipt?'],
      read: ['Every line', 'is read'],
      sum: ['Does it', 'add up?'],
      done: ['In your', 'journal'],
      decide: ['You decide', 'what to do'],
      dash: ['A dash, not', 'a guess'],
      off: ['It says how', 'much is off'],
    },
    no: 'no',
    retake: 'retake',
    /* joins the boxes when the drawing is read out */
    then: ', then ',
    list: [
      { id: 'good', button: 'All good', words: 'Read, added up, and in your journal with every item.' },
      {
        id: 'smudged',
        button: 'A smudged price',
        words: 'The line stays, with a dash where the price should be. With a price missing it can’t check the sum, so it saves the purchase and asks you for that price.',
      },
      {
        id: 'sum',
        button: 'It doesn’t add up',
        words: 'The purchase is kept, and an orange line says how far the items are from the printed total. One tap opens the purchase, so you can fix it.',
      },
      {
        id: 'not',
        button: 'Not a receipt',
        words: 'A letter, a menu, a blurry thumb. The photo is kept until you decide: retake it, edit it, or throw it away.',
      },
    ],
    phones: [
      {
        picture: { ...screen, file: 'short.webp', description: 'A purchase in the journal with the line: £1.75 not matched to an item, add it' },
        caption: '£1.75 has no item yet, so it says so',
      },
      {
        picture: { ...screen, file: 'notone.webp', description: 'A card in the journal: That doesn’t look like a receipt. Discard, Edit or Retake' },
        caption: 'Not a receipt? The photo waits for you',
      },
    ],
  },

  month: {
    title: 'From one evening to a whole month',
    text: ['Not how much went to the supermarket, but how much went on coffee.'],
    phones: [
      { picture: { ...screen, file: 'journal.webp', description: 'The journal, day by day, every item under its shop' }, caption: 'The journal, day by day' },
      {
        picture: { ...screen, file: 'overview.webp', description: 'The overview of December: a ring by category, then groceries, house and coffee' },
        caption: 'The overview, by what you bought',
      },
    ],
  },

  end: {
    title: 'Try it on your next shop',
    text: ['The first version is open on the web. Say what you bought, and watch the list appear.'],
    card: { label: 'Total Amount Spent', currency: '£', sum: '0.00', upload: 'Upload', speak: 'Speak' },
    link: { text: 'Try the first version', href: '/trace' },
    small:
      'The phone screens are the real app, filled with invented purchases. The receipts pictured here are made up. The ones in the tests were real, placed in mocked-up scenes: ten photos with the first model, then 24 readings of others with the new one, on 25 December 2026.',
  },
};
