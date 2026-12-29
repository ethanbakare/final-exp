/**
 * Every text, picture description and link of the COMICWOX case study (/work/comicwox).
 * Change the words between the quotes and save.
 * Pictures and films lie in public/images/work/comicwox/. A film is named without its ending:
 * the .mp4 and the .jpg with the same name, its first picture, belong together.
 */
export type Picture = { file: string; description: string };
export type FilmText = { film: string; width: number; height: number; description: string };

export const comicwox = {
  tabTitle: 'COMICWOX case study',

  opening: {
    title: 'Designing the system that designs',
    lead: 'Comicwox is a platform for African comics, and I design its posts and films with AI. I wanted anyone on the team to hand over one line of the content calendar and get back something I’d put my name to. This is how far that got.',
    scene:
      'A rough sketch of a poster with places for the main copy, the logo, the card and the central visual. The real parts lie around it, move into their places and become the finished poster',
    line: { day: 'Mon 21 Dec', job: 'Anime fan Detty December bingo', size: 'One picture' },
    places: { title: 'main copy', logo: 'logo', card: 'the card', people: 'central visual', lamp: 'tip', bubble: 'share', plaque: 'question' },
  },
  /* the seven steps, as they stand in the row that follows down the page */
  stepsLabel: 'The workflow',
  built: 'I built',
  decide: 'I decide',

  brief: {
    step: 'Brief',
    title: 'One calendar line becomes a brief',
    text: 'Before anything is drawn, the system writes down the job, the words it may not touch, what a reader must see first and what is still open.',
    built: 'A written method: 86 steps in eight groups, chosen per job.',
    decide: 'What is fixed, and what stays open.',
    line: { day: 'Mon 21 Dec', job: 'Anime fan Detty December bingo' },
    points: [
      { name: 'Job', text: 'One picture, 4:5. Anime fans mark it, screenshot it and share it.' },
      { name: 'Fixed', text: 'All 25 squares, word for word, in this order.' },
      { name: 'First', text: 'Reading the squares is the main job. Nothing on top of them.' },
      { name: 'Never', text: 'No character, logo or object from an existing anime.' },
      { name: 'Open', text: 'The idea is yours. Nobody has an expected answer.' },
    ],
  },

  research: {
    step: 'Research',
    title: 'Hundreds of references, one property',
    text: 'It searches by the job a design has to do, saves hundreds of pictures in minutes and lays them on numbered boards. What goes on is one property. Here: words on leaning blocks.',
    built: 'A collector, and boards where every picture has a code.',
    decide: 'Which reference, and the one thing we take from it.',
    stagesLabel: 'Stages of the research',
    /* a button shows the picture with its number, counted from 0 */
    stages: [
      { name: 'Collect', picture: 0 },
      { name: 'Sort', picture: 1 },
      { name: 'Pick', picture: 2 },
      { name: 'Apply', picture: 3 },
    ],
    pictures: [
      { file: 'r1.webp', description: 'A wall of small pictures: the 478 usable references of 481, each blurred to its colours' },
      { file: 'r2.webp', description: 'The same wall: only the dark ones are still lit' },
      { file: 'r3.webp', description: 'One reference, large; its four leaning strips are drawn on it' },
      { file: 'r4.webp', description: 'The film: each line on its own leaning block' },
    ],
  },

  concept: {
    step: 'Concept',
    title: 'Nine answers to one brief',
    text: 'Every idea goes through its own rounds, side by side, until it is worth agreeing. Then one is chosen.',
    built: 'Separate builders, and judges who don’t know whose work they see.',
    decide: 'What each round has to fix, and which poster goes out.',
    stagesLabel: 'Stages of the concepts',
    /* a button shows the picture with its number, counted from 0 */
    stages: [
      { name: 'Sketches', picture: 0 },
      { name: 'Midway', picture: 3 },
      { name: 'Agreed', picture: 7 },
      { name: 'Chosen', picture: 8 },
    ],
    pictures: [
      { file: 'g1.webp', description: 'Nine bingo posters side by side, step 1 of 8' },
      { file: 'g2.webp', description: 'Nine bingo posters side by side, step 2 of 8' },
      { file: 'g3.webp', description: 'Nine bingo posters side by side, step 3 of 8' },
      { file: 'g4.webp', description: 'Nine bingo posters side by side, step 4 of 8' },
      { file: 'g5.webp', description: 'Nine bingo posters side by side, step 5 of 8' },
      { file: 'g6.webp', description: 'Nine bingo posters side by side, step 6 of 8' },
      { file: 'g7.webp', description: 'Nine bingo posters side by side, step 7 of 8' },
      { file: 'g8.webp', description: 'Nine bingo posters side by side, step 8 of 8' },
      { file: 'd3.webp', description: 'The poster that was chosen' },
    ],
  },

  composition: {
    step: 'Composition',
    title: 'Blocked in before it is drawn',
    text: 'A layout is tested as dots, then as flat shapes, with the real words at phone size. Only then does it become a picture.',
    built: 'Flat blocks on the real slide, with every length measured.',
    decide: 'When a layout is ready to become a picture.',
    stagesLabel: 'Stages of the slide',
    /* a button shows the picture with its number, counted from 0 */
    stages: [
      { name: 'Dots', picture: 0 },
      { name: 'Shapes', picture: 1 },
      { name: 'Picture', picture: 2 },
      { name: 'Finished', picture: 3 },
    ],
    pictures: [
      { file: 'c1.webp', description: 'Rows of pale dots on black, with 160 million written under them' },
      { file: 'c2.webp', description: 'The same slide with hundreds of flat green phones instead of dots' },
      { file: 'c3.webp', description: 'A dark crowd holding up glowing phones' },
      { file: 'c4.webp', description: 'The finished slide: the crowd, larger type and a small red dash' },
    ],
  },

  tools: {
    title: 'So I built the tools',
    label: 'Which tool',
    /* every film in two shapes: wide for a computer, narrow for a phone */
    list: [
      {
        name: 'Posters',
        wide: { film: 'editor', width: 1440, height: 900 },
        narrow: { film: 'editor-s', width: 780, height: 818 },
        description: 'The editor: a hand is moved on a cover and put back',
        text: 'Every part stays movable. I designed this editor with the AI, and each arm, phone and sticker we make stays in its library.',
      },
      {
        name: 'Interviews',
        wide: { film: 'ti', width: 1440, height: 900 },
        narrow: { film: 'ti-s', width: 780, height: 818 },
        description: 'The interview editor: the size of every question changes at once, and the next slide has it too',
        text: 'One change reaches every slide. I built it so that the team can edit an interview without me.',
      },
      {
        name: 'Films',
        wide: { film: 'tm', width: 1440, height: 900 },
        narrow: { film: 'tm-s', width: 780, height: 818 },
        description: 'The film tool: a film is paused, its title is circled on the picture and a comment is sent',
        text: 'Pause a film, draw on the picture and leave a comment on that exact moment.',
      },
    ],
  },

  refinement: {
    step: 'Refinement',
    title: 'Every version is kept',
    text: 'Nine versions in one night, from plain words to a cover that moves. Nothing is overwritten, so the work can go back as easily as forward.',
    built: 'A cut-out tool, lettering drawn as whole stickers, and a library that keeps every part.',
    decide: 'What to go back to, and when to stop.',
    sliderLabel: 'Version of the cover',
    of: 'of',
    versions: [
      { name: 'Words only', file: 'w1.webp', description: 'Version 1: Words only' },
      { name: 'A drawn TV', file: 'w2.webp', description: 'Version 2: A drawn television' },
      { name: 'A phone', file: 'w3.webp', description: 'Version 3: A phone' },
      { name: 'Three cut-outs', file: 'w4.webp', description: 'Version 4: Three cut-outs' },
      { name: 'One picture that changes', file: 'w5.webp', description: 'Version 5: One picture that changes' },
      { name: 'Headline on top', file: 'w6.webp', description: 'Version 6: Headline on top' },
      { name: 'Our own black', file: 'w7.webp', description: 'Version 7: Our own black' },
      { name: 'A sticker', file: 'w8.webp', description: 'Version 8: A sticker' },
    ],
    last: { name: 'The final cover', film: 'wf', width: 800, height: 1000, description: 'The finished cover, a film: the sticker stays while the photograph under it changes' },
  },

  sticker: {
    steps: [
      { caption: 'Typed', file: 'k1.webp', description: 'The lettering sticker, step 1: Typed' },
      { caption: 'Drawn from words', file: 'k2.webp', description: 'The lettering sticker, step 2: Drawn from words' },
      { caption: 'Drawn from pictures', file: 'k3.webp', description: 'The lettering sticker, step 3: Drawn from pictures' },
      { caption: 'With a curl', file: 'k4.webp', description: 'The lettering sticker, step 4: With a curl' },
      { caption: 'Two lines, heavier', file: 'k5.webp', description: 'The lettering sticker, step 5: Two lines, heavier' },
      { caption: 'Edited, then approved', file: 'k6.webp', description: 'The lettering sticker, step 6: Edited, then approved' },
    ],
    text: 'The sticker on that cover has its own road. Words alone gave the wrong letters. My two reference pictures gave the right ones, and that became a rule: always attach a picture.',
  },

  rules: {
    title: 'Each sticker left a rule',
    text: 'Some faults came back, so the lessons were written down. The rules are what carried over to the next poster.',
    list: [
      { day: '14 November', rule: 'The first icons come with an outline of their own.', file: 'u1.webp', description: 'Rice ball, ramen and a game controller as stickers' },
      { day: '15 November', rule: 'An approved sticker is the guide for the next one.', file: 'u2.webp', description: 'Cosplay is an art form, as a black sticker' },
      { day: '19 November', rule: 'Cut the edge like scissors, never a perfect outline.', file: 'u3.webp', description: 'Drawn hands with a rough white cut edge' },
      { day: '26 November', rule: 'One shared tool cuts every edge.', file: 'u4.webp', description: 'A gold seal: AI should assist, not replace' },
      { day: '16 December', rule: 'Letters are drawn together with their backing.', file: 'u5.webp', description: 'The bingo title as a sticker' },
      { day: '22 December', rule: 'Change one thing at a time.', file: 'u6.webp', description: 'A hand holding a phone, as a sticker' },
    ],
  },

  review: {
    step: 'Review',
    title: 'When words fail, it draws',
    text: 'I stopped this arm: it came out of the floor, as the instruction had said. Without being asked, the AI sketched the right place on the poster and sent that along. I made the sketch part of how we work.',
    built: 'A composition check before drawing, reviewers with fixed roles, and a ruler for the size of props.',
    decide: 'Which fault matters, and which good move becomes a rule.',
    stagesLabel: 'Before, sketch, after',
    /* a button shows the picture with its number, counted from 0 */
    stages: [
      { name: 'Fault', picture: 0 },
      { name: 'Sketch', picture: 1 },
      { name: 'Corrected', picture: 2 },
    ],
    /* the words that belong to each picture */
    lines: ['“extending OFF BOTTOM edge”', 'The place, drawn on the poster', '“enters through the RIGHT VERTICAL SIDE EDGE”'],
    pictures: [
      { file: 'arm-w.webp', description: 'A hand holds a card, but its arm rises straight out of the floor. From a sister of the bingo poster' },
      { file: 'arm-g.webp', description: 'The same corner with a flat green arm coming in from the side' },
      { file: 'arm-r.webp', description: 'The finished arm comes in from the side' },
    ],
  },

  production: {
    step: 'Production',
    title: 'One idea becomes a whole set',
    text: 'What is settled becomes a template: the grounds, the type, the last slide. The next set starts from there and spends its time on the idea.',
    built: 'An interview editor, and film templates for new comics and creators.',
    decide: 'What is settled enough to become a template.',
    setsLabel: 'Which set',
    sets: [
      {
        name: 'New to African comics?',
        label: 'New to African comics?, all slides',
        slides: [
          { film: 'n1', width: 640, height: 800, description: 'Slide 1 of 6, moving' },
          { film: 'n2', width: 640, height: 800, description: 'Slide 2 of 6, moving' },
          { file: 'za3.webp', description: 'Slide 3 of 6' },
          { file: 'za4.webp', description: 'Slide 4 of 6' },
          { file: 'za5.webp', description: 'Slide 5 of 6' },
          { film: 'n6', width: 640, height: 800, description: 'Slide 6 of 6, moving' },
        ],
      },
      {
        name: 'Not Western',
        label: 'African comics don’t need to look Western, all slides',
        slides: [
          { file: 'zb1.webp', description: 'Slide 1 of 7' },
          { file: 'zb2.webp', description: 'Slide 2 of 7' },
          { file: 'zb3.webp', description: 'Slide 3 of 7' },
          { file: 'zb4.webp', description: 'Slide 4 of 7' },
          { file: 'zb5.webp', description: 'Slide 5 of 7' },
          { file: 'zb6.webp', description: 'Slide 6 of 7' },
          { file: 'zb7.webp', description: 'Slide 7 of 7' },
        ],
      },
      {
        name: 'Wake Up Nigeria',
        label: 'Wake Up Nigeria, all slides',
        slides: [
          { file: 'zc1.webp', description: 'Slide 1 of 7' },
          { file: 'zc2.webp', description: 'Slide 2 of 7' },
          { file: 'zc3.webp', description: 'Slide 3 of 7' },
          { file: 'zc4.webp', description: 'Slide 4 of 7' },
          { file: 'zc5.webp', description: 'Slide 5 of 7' },
          { file: 'zc6.webp', description: 'Slide 6 of 7' },
          { file: 'zc7.webp', description: 'Slide 7 of 7' },
        ],
      },
      {
        name: 'Studio or independent',
        label: 'Studio or independent?, all slides',
        slides: [
          { file: 'zd1.webp', description: 'Slide 1 of 6' },
          { file: 'zd2.webp', description: 'Slide 2 of 6' },
          { file: 'zd3.webp', description: 'Slide 3 of 6' },
          { file: 'zd4.webp', description: 'Slide 4 of 6' },
          { file: 'zd5.webp', description: 'Slide 5 of 6' },
          { file: 'zd6.webp', description: 'Slide 6 of 6' },
        ],
      },
      {
        name: 'AI and artists',
        label: 'AI is changing comics, all slides',
        slides: [
          { file: 'ze1.webp', description: 'Slide 1 of 3' },
          { file: 'ze2.webp', description: 'Slide 2 of 3' },
          { file: 'ze3.webp', description: 'Slide 3 of 3' },
        ],
      },
    ] as { name: string; label: string; slides: (Picture | FilmText)[] }[],
  },

  films: {
    title: 'Films run through the same system',
    text: 'A film we admire is measured frame by frame and rebuilt in plain cards. Then a comic goes in, and the movement stays for the next one.',
    /* the first two show the same movement and run in step */
    list: [
      { caption: 'The movement, in plain cards', film: 'st-a', width: 608, height: 1080, description: 'A plain coloured card grows between the letters of a word and shrinks again' },
      { caption: 'She Becomes', film: 'st-b', width: 608, height: 1080, description: 'The same movement with drawings from She Becomes' },
      { caption: 'Origin Wars, a movement of its own', film: 'st-c', width: 608, height: 1080, description: 'Two fighters from Origin Wars slide in side by side, a versus mark between them' },
      { caption: 'The bingo, as a film', film: 'f1', width: 640, height: 800, description: 'The bingo poster: the television flickers, everything around it stays still' },
      { caption: 'A template with a new creator', film: 'f2', width: 608, height: 1080, description: 'Covers by David Maforh slide past, the middle one larger' },
      { caption: 'The closing film', film: 'f3', width: 608, height: 1080, description: 'The closing film: comics, then a card that asks what you are loving' },
      { caption: 'A review, as a film', film: 'f4', width: 640, height: 800, description: 'The demon of Eroja looks out of a carved ring while lines of text pass' },
      { caption: 'Guess the studio', film: 'f5', width: 608, height: 1080, description: 'Comic covers slide past beside the name of their studio' },
      { caption: 'A stack of covers', film: 'f6', width: 608, height: 1080, description: 'Comic covers stack up, one in front of the other' },
    ],
  },

  months: {
    title: 'Two months, side by side',
    text: 'What I built into the system, and the posts that followed. Each picture is one post, on the day it was planned for.',
    list: [
      {
        day: '27 October',
        built: 'A poster editor, then an editor for interviews',
        posts: [
          { day: '2 Nov', file: 't1.webp', description: 'Something is coming' },
          { day: '2 Nov', file: 't2.webp', description: 'Ihuhu' },
          { day: '2 Nov', file: 't3.webp', description: 'Okunkun Orun' },
          { day: '2 Nov', file: 't4.webp', description: 'Eroja' },
          { day: '7 Nov', file: 't5.webp', description: 'One studio, three comics' },
        ],
      },
      {
        day: '9 November',
        built: 'A collector for references, a cut-out tool and a film library',
        posts: [
          { day: '16 Nov', file: 't6.webp', description: 'Wake Up Nigeria' },
          { day: '17 Nov', file: 't7.webp', description: 'She Becomes, film' },
          { day: '18 Nov', file: 't8.webp', description: 'She Becomes' },
          { day: '19 Nov', file: 't9.webp', description: 'Eroja review, film' },
        ],
      },
      {
        day: '19 November',
        built: 'The slide editor and its library of parts',
        posts: [
          { day: '20 Nov', file: 't10.webp', description: 'Studio or independent' },
          { day: '24 Nov', file: 't11.webp', description: 'John Uche, artist' },
          { day: '24 Nov', file: 't12.webp', description: 'She Becomes interview' },
          { day: '26 Nov', file: 't13.webp', description: 'AI is changing comics' },
          { day: '27 Nov', file: 't14.webp', description: 'Origin Wars, film' },
          { day: '28 Nov', file: 't15.webp', description: 'Origin Wars' },
          { day: '29 Nov', file: 't16.webp', description: 'Origin Wars interview' },
          { day: '9 Dec', file: 't17.webp', description: 'David Omobolaji, film' },
          { day: '10 Dec', file: 't18.webp', description: 'Ecclesia' },
          { day: '10 Dec', file: 't19.webp', description: 'Erinle' },
          { day: '10 Dec', file: 't20.webp', description: 'Shoki Shoki' },
          { day: '10 Dec', file: 't21.webp', description: 'Vex' },
          { day: '11 Dec', file: 't22.webp', description: 'Scourge interview' },
          { day: '15 Dec', file: 't23.webp', description: 'New to African comics, film' },
        ],
      },
      {
        day: '16 December',
        built: 'Separate builders, blind judges and the picture check',
        posts: [
          { day: '16 Dec', file: 't24.webp', description: 'Four comics for the holidays' },
          { day: '21 Dec', file: 't25.webp', description: 'Anime fan bingo, film' },
        ],
      },
      {
        day: '22 December',
        built: 'One method that joins all of it',
        posts: [
          { day: '26 Dec', file: 't26.webp', description: 'No need to look Western' },
        ],
      },
    ],
  },

  end: {
    title: 'Over 120 designs in two months',
    text: 'Twenty-six posts. The system brings the options, and I choose what goes out.',
    more: { text: 'See more projects', href: '/projects' },
    read: { text: 'readcomicwox.com', href: 'https://readcomicwox.com' },
    /* spoken by screen readers; the button itself shows a sign */
    pause: 'Pause the moving posters',
    play: 'Play the moving posters',
    /* the three rows of posters that pass behind */
    rows: [
      ['t6.webp', 'x1.webp', 't2.webp', 'x4.webp', 't24.webp', 't11.webp', 't15.webp', 't10.webp', 't20.webp'],
      ['y1.webp', 'y5.webp', 'y3.webp', 'y8.webp', 'y2.webp', 'y4.webp', 'y7.webp', 'y9.webp', 'y3.webp', 'y1.webp', 'y8.webp', 'y5.webp', 'y4.webp', 'y2.webp', 'y9.webp', 'y7.webp'],
      ['t23.webp', 't8.webp', 't4.webp', 'x2.webp', 't3.webp', 'x6.webp', 't19.webp', 't1.webp', 't25.webp'],
    ],
    small:
      'The comics belong to their artists: Taniart Concepts, Richard Kennery and John Uche, David Omobolaji, and the makers of Origin Wars, Scourge and every other comic shown. Photographs from Wake Up Nigeria, TVC Entertainment. The references are blurred because they belong to others.',
  },
};
