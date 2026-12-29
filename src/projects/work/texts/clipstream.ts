/**
 * Every text, picture description and link of the Clipstream case study (/work/clipstream).
 * Change the words between the quotes and save.
 * \u00a0 is a space at which a line never breaks: leave it where it stands.
 * Pictures lie in public/images/work/clipstream/.
 */
export const clipstream = {
  tabTitle: 'Clipstream case study',

  top: {
    picture: {
      file: 'nocatch.webp',
      width: 786,
      height: 1704,
      description: 'ChatGPT on a phone after a voice message: Sorry, I didn’t quite catch that. Try again',
    },
    reports: [
      {
        who: 'A ChatGPT user',
        where: 'OpenAI forum · Apr 2024',
        words: 'Voice messages over five minutes fail, and take everything with them.',
        likes: '37',
        replies: '52',
        colour: '#e4683a',
        href: 'https://community.openai.com/t/705251',
      },
      {
        who: 'An Android user',
        where: 'OpenAI forum · Feb 2025',
        words: 'Network error the second I press stop. Minutes of talking, lost.',
        likes: '2',
        replies: '9',
        colour: '#3a6fd8',
        href: 'https://community.openai.com/t/1123642',
      },
      {
        who: 'A ChatGPT user',
        where: 'OpenAI forum · Apr 2025',
        words: 'The whole speech is gone. No way to save it, no way to try again.',
        likes: '10',
        replies: '13',
        colour: '#2f9a68',
        href: 'https://community.openai.com/t/1238917',
      },
      {
        who: 'A dictation app user',
        where: 'GitHub · Feb 2026',
        words: 'Talked for about 15 minutes. The entire recording was lost.',
        likes: '',
        replies: '27',
        colour: '#7a57d1',
        href: 'https://github.com/cjpais/Handy/issues/783',
      },
      {
        who: 'A ChatGPT user',
        where: 'OpenAI forum · Jul 2024',
        words: 'Five minutes of talking, gone because the connection failed.',
        likes: '',
        replies: '',
        colour: '#c94a78',
        href: 'https://community.openai.com/t/874219',
      },
    ],
    caption: 'Real reports, told in my own words. Each one opens the original',
  },

  opening: {
    title: 'Clipstream',
    lead: 'You talk to an AI app for five minutes, the connection drops, and it’s all gone. Clipstream keeps what you said.',
    state: 'Working prototype',
    link: { text: 'Try it live', href: '/clipperstream' },
    answers: [
      { title: 'What I noticed', text: 'People keep losing minutes of speech to one failed upload, with nothing to go back to.' },
      { title: 'What I was looking for', text: 'Spoken words as safe as typed ones, inside the apps people already talk to.' },
      { title: 'What I decided', text: 'Save first, send second. If it still fails, say why, and keep the recording.' },
    ],
  },

  draft: {
    title: 'A typed draft waits. A\u00a0spoken one is gone',
    text: ['Leave ChatGPT half way through typing, and your words wait for you. Speak them, lose the connection, and they can be gone.'],
    typed: {
      picture: { file: 'typed.webp', width: 786, height: 1520, description: 'ChatGPT on a phone with a long typed draft waiting in the message box' },
      caption: 'Typed, and still there',
    },
    spoken: {
      picture: { file: 'nocatch.webp', width: 786, height: 1704, description: 'ChatGPT on a phone: Sorry, I didn’t quite catch that. The message is gone' },
      caption: 'Spoken for five minutes, and gone',
    },
  },

  save: {
    title: 'Save first, send second',
    text: ['The recording is kept before anything is sent, so losing the connection only means waiting. Turn aeroplane mode off to see.'],
    switchName: 'Aeroplane mode',
    tapHere: 'Tap here',
    whenOn: { todo: 'Turn it off', then: ' and the waiting note sends itself.' },
    whenOff: 'Back online. It goes by itself, and turns into your message.',
    phoneDescription: 'Clipstream inside ChatGPT: a voice note waits for the connection, then becomes a message',
  },

  parts: {
    title: 'I built the parts first',
    text: ['One recording, followed through every part. Press a step to hold it there.'],
    buttonsName: 'Follow one recording',
    steps: ['Ready', 'Recording', 'Saved', 'Back online', 'Done'],
    /* what the last box says at each step */
    doing: ['Listening for you', 'Hearing you', 'Waiting for the connection', 'Turning it into text', 'Ready to use'],
    names: { button: 'The record button', note: 'The note', message: 'What it tells you', list: 'The list' },
    emptyNote: 'A new, empty note',
    recordingNote: 'Recording into this note',
    transcript: 'Two days by the sea, then the train up to the lake. Ask Leila about the cabin before Friday.',
    clip: { title: 'Clip 001', time: '0:04' },
    list: {
      waiting: { title: 'Recording 01', date: 'Today' },
      done: { title: 'Sea, train and the lake', date: 'Today' },
      packing: { title: 'Packing for Friday', date: 'Yesterday' },
      talk: { title: 'Ideas for the talk', date: 'Monday' },
    },
  },

  flow: {
    title: 'Then I rebuilt the inside',
    text: ['It looked finished, but every fix uncovered another problem. So I kept the interface and rebuilt everything underneath.'],
    buttonsName: 'What happens to a recording',
    list: [
      { id: 'good', button: 'All good', words: 'The recording is saved, sent, tidied and in your list. Saving comes first, even when nothing goes wrong.' },
      { id: 'off', button: 'Offline', words: 'No connection, so the clip waits. The moment you’re back online it carries on from there, without you.' },
      {
        id: 'vpn',
        button: 'VPN in the way',
        words: 'The service can’t be reached through the VPN, so the app says so. The recording stays saved. Switch the VPN off and tap the clip to send it.',
      },
      { id: 'mute', button: 'Silence', words: 'There was nothing to hear. It says so once and stops, instead of trying for ever.' },
    ],
    /* the boxes of the drawing, two lines each */
    boxes: {
      rec: ['You press', 'done'],
      save: ['Saved in', 'your browser'],
      net: ['Is there a', 'connection?'],
      send: ['Sent to be', 'transcribed'],
      tidy: ['Tidied, and', 'given a title'],
      done: ['In your list'],
      wait: ['Waiting to', 'transcribe'],
      vpn: ['Blocked', 'by VPN'],
      mute: ['No audio', 'detected'],
    },
    no: 'no',
    back: 'back online',
    /* stands between the boxes when the drawing is read aloud */
    then: ', then ',
  },

  wrong: {
    title: 'So I told people what went wrong',
    text: ['Behind a VPN, my app said it heard nothing, and lost the note. Two weeks later it said what was wrong, and kept it.'],
    pictures: [
      {
        picture: { file: 'before-full.webp', width: 786, height: 1704, description: 'The app on a phone. It says No audio detected, and the screen above the Record button is empty' },
        caption: 'Before',
      },
      {
        picture: { file: 'after-full.webp', width: 786, height: 1704, description: 'The app on a phone. In the list of clips, Recording 01 is kept and marked Blocked by VPN' },
        caption: 'Two weeks later',
      },
    ],
    cardsTitle: 'Now each problem has its own card',
    cardsText: 'Same card, different problem, one clear thing to do.',
    clip: 'Clip 001',
    cards: [
      { status: 'waiting', time: '1:24', title: 'Waiting to transcribe', text: 'You’re offline. Nothing to do: it goes by itself.' },
      { status: 'vpn-blocked', time: '0:47', title: 'Blocked by VPN', text: 'Switch it off, then tap the clip to send it.' },
      { status: 'no-audio-detected', time: '0:12', title: 'No audio detected', text: 'There was nothing to hear. Check the microphone.' },
    ],
  },

  again: {
    title: 'You’ll want to read it again',
    text: ['The answers have paragraphs and lists. What you dictated is one long jumble. Clipstream tidies it, and means to keep every word, even the “um”.'],
    phones: [
      {
        picture: { file: 'raw.webp', width: 786, height: 1520, description: 'ChatGPT with a dictated message: one long sentence without commas' },
        caption: 'As it was spoken',
      },
      {
        picture: { file: 'tidy.webp', width: 786, height: 1520, description: 'The same message with paragraphs, a list and numbered questions' },
        caption: 'Tidied',
      },
    ],
  },

  end: {
    title: 'Try it in a tunnel',
    text: ['Switch your connection off, record something, and switch it back on.'],
    bar: { time: '0:42', done: 'DONE' },
    link: { text: 'Open Clipstream', href: '/clipperstream' },
    small:
      'ChatGPT is rebuilt here to show the idea. OpenAI had no part in it. Messages, clips and times are examples. The two older versions are the original code, run again in December 2026 with example notes, so the dates in the list are from that day.',
  },
};
