/**
 * Everything the email window does: opening out of a button, its place and height, moving it by its head,
 * writing, sending. The markup is MailWindow.tsx; states are attributes (see mail.module.css).
 */
import { openMail } from '@/projects/site-nav/openMail';
import { keepDraft, keepOpen, readDraft } from './draft';
import { flight } from './flight';
import { genie } from './genie';
import { envelopeSeen, middle } from './middle';
import { MAIL_WORDS as words } from './words';

/** Here the window is a tray from below: a phone, upright or on its side (also in mail.module.css). */
const PHONE = '(max-width: 600px), (max-height: 500px) and (pointer: coarse)';
/** The least height of the message field, small window. */
const LEAST_TEXT = 168;
/** With less than this to be seen, or this much taken from below, the keyboard is up. */
const KEYBOARD = 520;
const KEYS = 180;
/** Longer than the server waits for Resend, so that its answer always arrives first. */
const PATIENCE = 14000;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function startMail(root: HTMLElement, firstButton: HTMLElement | null) {
  const one = <T extends HTMLElement = HTMLElement>(part: string) => root.querySelector<T>(`[data-part="${part}"]`)!;
  const box = one<HTMLFormElement>('box');
  const [message, mirror, ghost, noteLine, otherWay, sendButton, sizeButton, head] = ['message', 'mirror', 'ghost', 'note', 'other-way', 'send', 'size', 'head'].map((part) => one(part));
  const field = (name: string) => box.elements.namedItem(name) as HTMLInputElement;
  const [from, subject, text, website] = ['from', 'subject', 'text', 'website'].map(field);
  const place = root.parentElement!; // the portal's own element in <body>
  const under = place.querySelector<HTMLElement>('[data-part="under-keys"]')!; // see mail.module.css
  const ground = under.firstElementChild as HTMLElement;
  const ending = new AbortController();
  const { signal } = ending;

  const state = (name: string, on: boolean) => box.toggleAttribute(`data-${name}`, on);
  const closed = () => box.hasAttribute('data-closed');
  const isBig = () => root.hasAttribute('data-big');
  const phone = () => matchMedia(PHONE).matches;
  /** On its side the keyboard leaves no room for a tray: there Safari may push the page, as it does everywhere. */
  const upright = () => innerHeight > innerWidth;
  let busy = false; // a message is on its way to the server, or the letter flies
  let moving = false; // the window or tray opens or closes
  let opener = firstButton;

  const note = (line: string, kind: '' | 'ok' | 'failed' = '') => {
    noteLine.textContent = line;
    noteLine.toggleAttribute('data-ok', kind === 'ok');
    otherWay.hidden = kind !== 'failed';
    lay(box.hasAttribute('data-glides'));
  };
  const keep = () => keepDraft({ from: from.value, subject: subject.value, text: text.value });

  /* ---- "Send me a message" writes itself while the field is empty, not in use, and the page is seen ---- */
  let turn = 0;
  const free = () => !closed() && !moving && !text.value && document.activeElement !== text && !busy && !document.hidden && !signal.aborted;
  const stops = () => {
    turn++;
    state('plays', false);
  };
  async function plays() {
    const me = ++turn;
    const on = () => me === turn && free();
    if (calm() || !free()) return state('plays', false);
    const line = words.hint;
    ghost.textContent = '';
    ghost.toggleAttribute('data-blinks', true);
    state('plays', true);
    await wait(900);
    while (on()) {
      ghost.toggleAttribute('data-blinks', false);
      for (let i = 1; i <= line.length && on(); i++) {
        ghost.textContent = line.slice(0, i);
        await wait(line[i] === ' ' ? 150 : 70 + ((i * 37) % 50));
      }
      ghost.toggleAttribute('data-blinks', true);
      await wait(2650);
      if (!on()) break;
      ghost.toggleAttribute('data-blinks', false);
      for (let i = line.length - 1; i >= 0 && on(); i--) {
        ghost.textContent = line.slice(0, i);
        await wait(38);
      }
      ghost.toggleAttribute('data-blinks', true);
      await wait(1060);
    }
    if (me === turn) state('plays', false);
  }

  /* ---- where the window lies and how high it is. Its place is kept from the lower right corner, so it grows upwards ---- */
  const view = window.visualViewport;
  let held = 0; // the height stays while the letter flies
  let flies: AbortController | null = null; // the letter is on its way: all keeps its place and height, whatever the browser's own bars do; abort ends it at once
  let own: { width: number; height: number } | null = null; // the size somebody pulled it to
  let stand: 'text' | 'low' | 'full' = 'text'; // where the tray rests: as high as its text asks, or where a finger put it
  let corner = { right: 24, bottom: innerHeight > 640 ? 24 : 16 };
  const textHeight = () => {
    mirror.textContent = (text.value || ' ') + (text.value.endsWith('\n') ? ' ' : '');
    return Math.ceil(mirror.offsetHeight);
  };
  /** The smallest size: all of it can be read and pressed, with five lines to write in (three on a low screen). */
  const least = () => ({
    width: Math.min(400, document.documentElement.clientWidth - 32),
    height: Math.min(box.offsetHeight - message.offsetHeight + (innerHeight > 700 ? 132 : 92), innerHeight - 16),
  });
  /** How high the tray can stand without the keyboard: at its lowest, by its text, and full. */
  const rests = (H: number, rest: number) => {
    const full = H - 44;
    return { low: Math.min(full, rest + 150), text: Math.min(full, rest + Math.max(150, textHeight())), full };
  };
  /** The last written line keeps its distance from the field's lower edge: browsers stop as soon as the caret itself is seen. */
  const showCaret = () => {
    if (document.activeElement !== text) return;
    const written = text.value.slice(0, text.selectionEnd ?? undefined);
    mirror.textContent = written + (!written || written.endsWith('\n') ? ' ' : '');
    text.scrollTop = Math.max(text.scrollTop, mirror.offsetHeight - text.clientHeight);
  };
  let pageEnd = 0; // how long the page is without us
  /** The tray, and what belongs to it in the page below. */
  const put = (left: number, top: number, w: number, h: number) => {
    Object.assign(box.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
    if (!phone()) return;
    Object.assign(under.style, { top: `${scrollY}px`, height: `${Math.max(0, Math.min(innerHeight + 200, pageEnd - scrollY))}px` });
    Object.assign(ground.style, { left: `${left}px`, top: `${top + 30}px`, width: `${w}px` });
  };
  function lay(glide = false) {
    if (flies) return;
    const W = document.documentElement.clientWidth;
    const seen = view && (upright() || !phone()) ? view : { height: innerHeight, offsetTop: 0 };
    const H = seen.height;
    state('glides', glide);
    ground.toggleAttribute('data-glides', glide);
    const tight = phone() && (H < KEYBOARD || innerHeight - H > KEYS);
    root.toggleAttribute('data-tight', tight);
    if (message.offsetHeight < 40) box.style.height = 'auto'; // squeezed: the other lines run over the edge and can't be measured
    const rest = box.offsetHeight - message.offsetHeight;
    let w, h, left, top;
    if (phone()) {
      w = Math.min(W, 640);
      h = tight ? H - 8 : rests(H, rest)[stand]; // over the keyboard always all the room there is, so that nothing moves while one writes
      left = (W - w) / 2;
      top = seen.offsetTop + H - h; // on the keyboard, when there is one
    } else if (isBig()) {
      w = Math.min(860, W - 48);
      h = Math.min(860, H - 48);
      left = (W - w) / 2;
      top = (H - h) / 2;
    } else {
      const min = least();
      w = Math.min(own ? Math.max(own.width, min.width) : 484, W - 16);
      h = own ? Math.min(Math.max(own.height, min.height), H - 16) : held || Math.min(H - 32, rest + Math.max(LEAST_TEXT, textHeight()));
      left = Math.min(Math.max(8, W - w - corner.right), W - w - 8);
      top = Math.min(Math.max(8, H - h - corner.bottom), H - h - 8);
    }
    put(left, top, w, h);
    text.toggleAttribute('data-long', text.scrollHeight > text.clientHeight + 1);
  }
  /** Over the whole page (big, or on a phone) nothing behind the window can be reached. */
  const holdPage = () => {
    const over = !closed() && (phone() || isBig());
    for (const other of document.body.children) if (other !== place && other instanceof HTMLElement && !['SCRIPT', 'STYLE'].includes(other.tagName)) {
      if (over && !other.inert) {
        other.inert = true;
        other.setAttribute('data-mail-held', '');
      } else if (!over && other.hasAttribute('data-mail-held')) {
        other.inert = false;
        other.removeAttribute('data-mail-held');
      }
    }
    if (over) box.setAttribute('aria-modal', 'true');
    else box.removeAttribute('aria-modal');
  };
  const size = (big: boolean) => {
    root.toggleAttribute('data-big', big);
    sizeButton.setAttribute('aria-label', big ? words.smaller : words.bigger);
    holdPage();
    lay(true);
    // the text wraps at another width while the window changes: measure once more when it is there
    setTimeout(() => !signal.aborted && lay(), 320);
  };

  /** Behind the tray the page stays where it is. */
  let page = { y: 0, path: '' };
  const holdScroll = () => {
    page = { y: scrollY, path: location.pathname };
    under.hidden = true;
    pageEnd = document.documentElement.scrollHeight;
    under.hidden = !phone();
  };

  /** The tray comes up from below or goes down again; from: how far a finger has drawn it down already. */
  const tray = async (way: 'in' | 'out', from = 0) => {
    const away = `translateY(${box.offsetHeight + 20}px)`;
    box.style.visibility = '';
    root.toggleAttribute('data-tray', way === 'in');
    const frames = calm()
      ? [{ opacity: way === 'in' ? 0 : 1 }, { opacity: way === 'in' ? 1 : 0 }]
      : [{ transform: way === 'in' ? away : `translateY(${from}px)` }, { transform: way === 'in' ? 'none' : away }];
    const time = { duration: calm() ? 120 : way === 'in' ? 460 : 300, easing: way === 'in' ? 'cubic-bezier(.32,.72,0,1)' : 'cubic-bezier(.4,0,.8,.6)' };
    ground.animate(frames, time);
    await box.animate(frames, time).finished;
  };

  /* ---- open(fromButton), close(toButton) ---- */
  const seen = (button: HTMLElement | null): button is HTMLElement => {
    if (!button?.isConnected) return false;
    const r = button.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && (button.checkVisibility?.({ visibilityProperty: true }) ?? true);
  };
  /** The button it came from; if that is gone, the one in the bar. */
  const home = () => [opener, ...document.querySelectorAll<HTMLElement>('[data-mail-button]')].find(seen) ?? null;

  async function open(button: HTMLElement | null, still = false) {
    moving = true;
    state('glides', false);
    box.style.visibility = 'hidden'; // laid out, but not seen, until the movement ends
    state('closed', false);
    stand = 'text';
    holdScroll();
    lay();
    if (phone()) {
      if (still) root.setAttribute('data-tray', '');
      else await tray('in');
    } else if (seen(button) && !still) await genie(box, button, 'out');
    box.style.visibility = '';
    if (signal.aborted) return;
    keepOpen(true);
    holdPage();
    moving = false;
    // where fingers write, the keyboard would jump up at once over a window nobody has read yet
    if (!still) (phone() || matchMedia('(pointer: coarse)').matches ? box : from.value ? text : from).focus({ preventScroll: true });
    plays();
  }
  async function close(button: HTMLElement | null, drawn = 0) {
    moving = true;
    stops();
    if (isBig()) {
      size(false);
      await wait(calm() ? 20 : 330);
    }
    if (phone()) await tray('out', drawn);
    else if (button) await genie(box, button, 'in');
    else await box.animate([{ opacity: 1 }, { opacity: 0 }], 160).finished;
    if (signal.aborted) return;
    state('closed', true);
    under.hidden = true;
    keepOpen(false);
    note('');
    holdPage();
    // after a finger no ring round the button
    button?.focus({ preventScroll: true, ...(matchMedia('(pointer: coarse)').matches && { focusVisible: false }) } as FocusOptions);
    moving = false;
  }
  const press = (button: HTMLElement) => {
    if (moving || busy) return;
    if (!closed()) return void close(button);
    opener = button;
    open(button);
  };
  const shut = (drawn = 0) => {
    if (!moving && !busy && !closed()) close(home(), drawn);
  };

  /* ---- sending ---- */
  let sent: string[] | null = null; // what is being sent; until then nobody writes
  const fields = [from, subject, text];
  const empty = () => {
    if (sent) sent = ['', '', ''];
    for (const f of fields) f.value = '';
    text.scrollTop = 0;
    keep();
  };
  const refused = (line: string, where: HTMLElement) => {
    note(line);
    where.focus({ preventScroll: true });
  };
  async function ask(): Promise<number> {
    try {
      const answer = await fetch('/api/mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: from.value.trim(), subject: subject.value.trim(), text: text.value, website: website.value }),
        signal: AbortSignal.timeout(PATIENCE),
      });
      return answer.status;
    } catch {
      return 0;
    }
  }
  box.addEventListener(
    'submit',
    async (e) => {
      e.preventDefault();
      if (busy || moving) return;
      if (!from.value.trim() || !from.checkValidity()) return refused(words.noAddress, from);
      if (!text.value.trim()) return refused(words.noText, text);
      busy = true;
      sent = fields.map((f) => f.value);
      stops();
      note('');
      sendButton.textContent = words.sending;
      box.setAttribute('aria-busy', 'true');
      const status = await ask();
      if (signal.aborted) return;
      sendButton.textContent = words.send;
      box.removeAttribute('aria-busy');
      if (status === 200) {
        try {
          await letterGoes();
        } catch {} // whatever happens to the picture: the message has gone, and the form says so
        empty();
      }
      sent = null;
      busy = false;
      if (signal.aborted) return;
      if (status === 200) note(words.sent, 'ok');
      else if (status === 400) refused(words.noAddress, from);
      else note(status === 429 ? words.tooMany : words.failed, 'failed');
      plays();
    },
    { signal },
  );
  const frame = () => Promise.race([new Promise((done) => requestAnimationFrame(done)), wait(100)]); // a page put away has no frames
  const writes = () => fields.includes(document.activeElement as HTMLInputElement);
  /** Over the keyboard the envelope comes to the middle and the keyboard stays; otherwise the letter flies to the envelope at the top. */
  async function letterGoes() {
    // a keyboard that goes by itself at the press: the room it gives back comes in steps
    if (phone() && !writes()) for (let i = 0, last = 0; i < 40 && !document.hidden; i++) {
      const height = view?.height ?? 0;
      if (i % 5 === 4) {
        if (height === last) break;
        last = height;
      }
      await frame();
    }
    if (document.hidden || calm()) return;
    lay();
    const way = phone() && !envelopeSeen(root) ? middle : flight;
    if (way === flight && writes()) (document.activeElement as HTMLElement).blur();
    held = box.offsetHeight;
    const cut = new AbortController();
    flies = cut;
    root.setAttribute('data-flies', '');
    try {
      await way(
        root,
        () => {
          empty();
          held = 0;
          if (phone() || isBig()) return; // these wait until the letter is back
          flies = null;
          lay(true);
          flies = cut;
        },
        cut.signal,
      );
    } finally {
      held = 0;
      flies = null;
      root.removeAttribute('data-flies');
      lay(true);
    }
  }
  // while it is sent nobody writes. A field made read-only would send the keyboard away, and what a keyboard has begun to
  // compose can't be held back everywhere: then the field gets back what it had
  box.addEventListener('beforeinput', (e) => busy && e.preventDefault(), { signal });
  // Safari on a phone now and then drops a press when something on the page changes in the same moment, as the keyboard's
  // word suggestions do: the finger itself sends
  sendButton.addEventListener(
    'touchend',
    (e) => {
      const { clientX, clientY } = e.changedTouches[0];
      if (!e.cancelable || !sendButton.contains(document.elementFromPoint(clientX, clientY))) return;
      e.preventDefault();
      box.requestSubmit();
    },
    { signal },
  );
  otherWay.addEventListener('click', () => openMail(subject.value, text.value), { signal });

  /* ---- hands and keys ---- */
  const on = { signal };
  text.addEventListener('focus', stops, on);
  text.addEventListener('blur', () => plays(), on);
  box.addEventListener(
    'input',
    () => {
      if (sent) return fields.forEach((f, i) => (f.value = sent![i]));
      if (text.value) stops();
      note('');
      keep();
      lay();
      showCaret();
      requestAnimationFrame(showCaret); // after the browser's own scrolling
    },
    on,
  );
  // On a phone Safari pushes the whole page up to show a field the keyboard would cover. The tray moves onto the keyboard
  // by itself, so the field stands near the top of the screen for the moment it is chosen (by a finger, by the arrows above the keys,
  // or by us), and Safari has nothing to push.
  const aside = (f: HTMLElement) => {
    if (!phone() || !upright() || f.style.transform) return;
    f.style.transform = `translateY(${(view?.offsetTop ?? 0) + 80 - f.getBoundingClientRect().top}px)`;
    requestAnimationFrame(() => {
      f.style.transform = '';
    });
  };
  // the arrows scroll the page behind all the same: it goes straight back
  addEventListener('scroll', () => {
    if (closed() || !phone()) return;
    if (location.pathname !== page.path) holdScroll();
    else if (Math.abs(scrollY - page.y) > 1) scrollTo({ top: page.y, behavior: 'instant' });
  }, on);
  // and no finger moves it either; in the window only the field with a long text scrolls (touch-action in mail.module.css)
  document.addEventListener('touchmove', (e) => !closed() && phone() && e.cancelable && !box.contains(e.target as Node) && e.preventDefault(), { signal, passive: false, capture: true });
  for (const f of [from, subject, text]) {
    f.addEventListener('focus', () => aside(f), on);
    f.addEventListener(
      'touchend',
      (e) => {
        if (!phone() || !upright() || document.activeElement === f || !e.cancelable) return;
        e.preventDefault();
        aside(f);
        f.focus({ preventScroll: true });
      },
      on,
    );
  }
  text.addEventListener('scroll', () => text.toggleAttribute('data-scrolled', text.scrollTop > 4), on);
  document.addEventListener('visibilitychange', () => (document.hidden ? stops() : plays()), on);
  // turned or hidden while the letter flies: what was measured no longer holds, or nobody sees it
  let width = innerWidth;
  document.addEventListener('visibilitychange', () => document.hidden && flies?.abort(), on);
  addEventListener('resize', () => {
    if (innerWidth !== width) flies?.abort();
    width = innerWidth;
    root.toggleAttribute('data-tray', phone() && !closed());
    if (!closed()) holdScroll();
    lay();
    holdPage();
  }, on);
  view?.addEventListener('resize', () => {
    lay();
    showCaret();
  }, on);
  view?.addEventListener('scroll', () => lay(), on);
  document.fonts.ready.then(() => !signal.aborted && lay());

  one('close').addEventListener('click', () => shut(), on);
  sizeButton.addEventListener('click', () => !busy && !moving && size(!isBig()), on);
  one('veil').addEventListener('click', () => {
    if (busy || moving) return;
    if (phone()) shut();
    else size(false);
  }, on);
  // asked of the place, not of the target: after a press on the head the box has caught the mouse (see follow)
  box.addEventListener('dblclick', (e) => {
    const strip = head.getBoundingClientRect();
    if (e.clientY >= strip.top && e.clientY <= strip.bottom && !(e.target as Element).closest('button,[data-pull]') && !phone() && !busy && !moving) size(!isBig());
  }, on);
  // Escape belongs to what lies on top: the window first, then the page
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || e.isComposing || closed()) return;
      e.stopPropagation();
      if (busy || moving) return;
      if (isBig()) size(false);
      else shut();
    },
    { signal, capture: true },
  );
  // What happens in the window is not the page's business: the About page, say, closes its card on a press elsewhere.
  for (const kind of ['click', 'keydown', 'keyup', 'pointerdown', 'touchstart', 'touchmove', 'touchend']) place.addEventListener(kind, (e) => e.stopPropagation(), { signal, passive: true });

  /** Follows the finger or mouse from here until it lets go. */
  const follow = (e: PointerEvent, target: HTMLElement, move: (m: PointerEvent) => void, ended?: (m: PointerEvent) => void) => {
    target.setPointerCapture(e.pointerId);
    state('glides', false);
    state('held', true);
    const letGo = new AbortController();
    const until = { signal: letGo.signal };
    const end = (m: PointerEvent) => {
      state('held', false);
      document.documentElement.style.cursor = '';
      state('pulled', false);
      letGo.abort();
      ended?.(m);
    };
    target.addEventListener('pointermove', move, until);
    // a link or picture that comes to lie under the mouse as the window moves off would be dragged instead (Chrome)
    document.addEventListener('dragstart', (d) => d.preventDefault(), { ...until, capture: true });
    target.addEventListener('pointerup', end, until);
    target.addEventListener('pointercancel', end, until);
  };
  /** The tray follows the finger at its head, up and down, and comes to rest at the nearest height or where a flick sends it; far or fast enough down closes it. */
  const draw = (e: PointerEvent) => {
    const veil = one('veil');
    const from = box.getBoundingClientRect();
    const heights = rests(from.bottom - (view?.offsetTop ?? 0), box.offsetHeight - message.offsetHeight);
    // over the keyboard there is one height; otherwise the three, without those that are nearly the same
    const all: [typeof stand, number][] = root.hasAttribute('data-tight')
      ? [[stand, from.height]]
      : (['low', 'text', 'full'] as const).filter((n) => n === 'text' || Math.abs(heights[n] - heights.text) > 24).map((n) => [n, heights[n]]);
    const lowest = all[0][1];
    const highest = all[all.length - 1][1];
    let h = from.height;
    let y = 0; // how far below its lowest
    let lately = [e]; // the last tenth of a second, for the speed
    ground.removeAttribute('data-glides');
    follow(
      e,
      box,
      (m) => {
        const wanted = from.height - (m.clientY - e.clientY);
        h = Math.min(highest, Math.max(lowest, wanted));
        y = Math.max(0, lowest - wanted);
        lately = [...lately.filter((l) => m.timeStamp - l.timeStamp < 100), m];
        put(from.left, from.bottom - h, from.width, h);
        box.style.transform = ground.style.transform = y ? `translateY(${y}px)` : '';
        veil.style.opacity = String(1 - y / h);
      },
      (m) => {
        const last = lately[lately.length - 1];
        const since = lately.find((l) => m.timeStamp - l.timeStamp < 100) ?? last;
        const speed = (last.clientY - since.clientY) / Math.max(1, m.timeStamp - since.timeStamp);
        const moved = last.clientY - e.clientY;
        const flick = Math.abs(speed) > 0.55 && Math.abs(moved) > 24;
        veil.style.opacity = '';
        box.style.transform = ground.style.transform = '';
        if (y > 110 || (flick && speed > 0 && (y > 24 || speed > 1.8))) return shut(y);
        const goal =
          flick && speed < 0 ? all.find(([, a]) => a > from.height + 1 && a >= h) ?? all[all.length - 1]
          : flick ? [...all].reverse().find(([, a]) => a < from.height - 1 && a <= h) ?? all[0]
          : all.reduce((a, b) => (Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a));
        if (Math.abs(moved) > 4) stand = goal[0];
        lay(!calm());
        if (y) for (const part of [box, ground]) part.animate([{ transform: `translateY(${y}px)` }, { transform: 'none' }], { duration: calm() ? 1 : 320, easing: 'cubic-bezier(.32,.72,0,1)' });
      },
    );
  };
  /* moving it: by everything above the lower edge of NEW MESSAGE */
  box.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || (e.target as Element).closest('button,input,textarea,label,[data-pull]') || e.clientY > head.getBoundingClientRect().bottom || isBig() || busy || moving) return;
      if (phone()) return draw(e);
      const b = box.getBoundingClientRect();
      const W = document.documentElement.clientWidth;
      follow(e, box, (m) => {
        const left = Math.min(Math.max(8, b.left + m.clientX - e.clientX), W - b.width - 8);
        const top = Math.min(Math.max(8, b.top + m.clientY - e.clientY), innerHeight - b.height - 8);
        corner = { right: W - left - b.width, bottom: innerHeight - top - b.height };
        lay();
      });
    },
    on,
  );
  /* pulling an edge or corner: the opposite edge stays. From then on the window keeps that size, and long text scrolls */
  for (const edge of box.querySelectorAll<HTMLElement>('[data-pull]')) edge.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || busy || moving) return;
      e.preventDefault();
      const side = edge.dataset.pull!;
      const b = box.getBoundingClientRect();
      const W = document.documentElement.clientWidth;
      const min = least();
      document.documentElement.style.cursor = getComputedStyle(edge).cursor;
      state('pulled', true);
      follow(e, edge, (m) => {
        const dx = m.clientX - e.clientX;
        const dy = m.clientY - e.clientY;
        let { left, top, right, bottom } = b;
        if (side.includes('w')) left = Math.min(Math.max(8, left + dx), right - min.width);
        if (side.includes('e')) right = Math.max(Math.min(W - 8, right + dx), left + min.width);
        if (side.includes('n')) top = Math.min(Math.max(8, top + dy), bottom - min.height);
        if (side.includes('s')) bottom = Math.max(Math.min(innerHeight - 8, bottom + dy), top + min.height);
        own = { width: right - left, height: bottom - top };
        corner = { right: W - right, bottom: innerHeight - bottom };
        lay();
      });
    },
    on,
  );

  const draft = readDraft();
  from.value = draft.from ?? '';
  subject.value = draft.subject ?? '';
  text.value = draft.text ?? '';
  open(firstButton, !firstButton);

  return {
    press,
    stop: () => {
      ending.abort();
      turn++;
      state('closed', true);
      under.hidden = true;
      holdPage();
    },
  };
}
