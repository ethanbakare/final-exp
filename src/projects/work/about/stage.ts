/**
 * Everything that moves on the About page: the opening, the stickers' places, the cards, swipe and keys.
 * The markup is AboutPage.tsx; states are attributes on the page (see about.module.css).
 *
 * startStage plays the opening and returns the function that stops everything.
 */

/** Ten pictures: card-1.webp to card-10.webp, the last one is the portrait. */
export const WORKS = 10;
/** The opening starts when these are there; the others load while it runs. */
export const WORKS_FIRST = 5;

/** How far each work is turned, in degrees. The portrait stands straight. */
const TURNS = [-2.5, 2, -3, 2.5, -2, 3, -2.5, 2.2, -2.8, 0];
/** A new work every 300 ms. */
const STEP = 300;
/** The pile drifts back from the one size to the other, slowly and the whole time. */
const DRIFT_FROM = 1.2;
const DRIFT_TO = 0.96;
/** The portrait stands alone this long before it leaves, and flies this long. */
const HOLD = 430;
const FLIGHT = 780;
/** Where the face is in portrait.webp: left, top and diameter as shares of the picture. */
const FACE = { x: 0.0087, y: 0.0425, d: 0.9667 };
/** The portrait's picture is this much wider than a work, so that the circle fits round the head. */
const PORTRAIT_WIDER = 1.2;

/** The stickers' places round their common centre, at size 1. */
const PLACES_PHONE = [[-141, -42], [9, 102], [114, -40]];
const PLACES_WIDE = [[-122, -36], [10, 91], [101, -34]];

const PHONE = 700;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const decoded = (img: HTMLImageElement) => img.decode().catch(() => undefined);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Room = { w: number; h: number; phone: boolean; f: number; y: number };
/** Where a sticker stands while a card is open: side -1 left, 0 middle, 1 right. */
type Stand = { side: number; x: number; big: number; small: number };

export function startStage(page: HTMLElement): () => void {
  const root = document.documentElement;
  const all = <T extends Element = HTMLElement>(part: string) => [...page.querySelectorAll<T>(`[data-part="${part}"]`)];
  const one = <T extends Element = HTMLElement>(part: string) => all<T>(part)[0];

  const stickers = all('sticker');
  const texts = all('text');
  const letters = all<SVGElement>('letter');
  const works = all<HTMLImageElement>('work');
  const dots = all('dot');
  const main = one('main');
  const card = one('card');
  const scroller = one('scroller');
  const pile = one('pile');
  const portrait = one<HTMLImageElement>('portrait');
  const turned = stickers.map((o) => o.querySelector<HTMLElement>('[data-part="turned"]')!);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ending = new AbortController();
  const { signal } = ending;
  const alive = () => !signal.aborted;

  const has = (state: string) => page.hasAttribute(`data-${state}`);
  const state = (name: string, on: boolean) => page.toggleAttribute(`data-${name}`, on);
  const put = (name: string, value: string | number) => page.style.setProperty(`--${name}`, String(value));

  let room: Room = { w: 0, h: 0, phone: false, f: 1, y: 0 };
  let current = -1;
  let pressed = false;
  let byKeyboard = false;
  let closings = 0;
  const stands: Stand[] = [];

  const set = (o: HTMLElement, x: number, y: number, s: number, opacity: number) => {
    o.style.setProperty('--x', `${x}px`);
    o.style.setProperty('--y', `${y}px`);
    o.style.setProperty('--s', String(s));
    o.style.setProperty('--o', String(opacity));
  };

  /** Sizes for this window: the size of the stickers, their centre, and the name below them. */
  function measure(): Room {
    const w = root.clientWidth;
    const h = innerHeight;
    const phone = w <= PHONE;
    let f: number, y: number, nameTop: number;
    if (phone) {
      f = Math.min((w - 36) / 540, (h - 330) / 430);
      const whole = f * 392 + 54 + 56;
      y = Math.max(116, (h - whole) * 0.5 + 6) + f * 187;
      nameTop = y + f * 198 + 54;
    } else {
      const low = h < 520;
      const top = 57 + (low ? 24 : 64);
      const bottom = h - 60 - (low ? 56 : 106);
      f = Math.min(1.42, (bottom - top) / 366, w / 860);
      y = top + f * 167 + (bottom - top - f * 354) * 0.5;
      nameTop = y + f * 187 + (low ? 20 : 36);
    }
    put('name-top', `${nameTop}px`);
    return { w, h, phone, f, y };
  }
  const places = () => (room.phone ? PLACES_PHONE : PLACES_WIDE).map(([x, y]) => [room.w / 2 + x * room.f, room.y + y * room.f]);
  const newRoom = () => {
    room = measure();
    put('f', room.f);
  };
  const atHome = () => {
    newRoom();
    places().forEach(([x, y], i) => set(stickers[i], x, y, 1, 1));
  };

  const safeBottom = () => {
    const probe = document.createElement('i');
    probe.style.cssText = 'position:fixed;height:env(safe-area-inset-bottom)';
    page.append(probe);
    const height = probe.offsetHeight;
    probe.remove();
    return height;
  };
  /** On a phone the tray is as high as its text, up to 70 % of the window. */
  function trayHeight() {
    const most = Math.round(innerHeight * 0.7);
    const height = Math.min(most, Math.round(texts[current].offsetHeight) + 26 + 22 + 54 + 14 + safeBottom());
    state('more', height >= most);
    put('card-y', `${most - height}px`);
    put('card-h', `${height}px`);
    put('dots-top', `${innerHeight - height - 17}px`);
    return height;
  }

  /** The card is closed: the pressed one goes home. The two others leave where they waited and come up again beside their places. */
  function goHome(closed: number) {
    const mine = ++closings;
    newRoom();
    places().forEach(([x, y], i) => {
      const o = stickers[i];
      const settled = (ms: number) => setTimeout(() => mine === closings && (o.style.transition = ''), ms);
      if (i === closed) {
        o.style.transition = 'transform .6s cubic-bezier(.42,.08,.14,1)';
        set(o, x, y, 1, 1);
        settled(640);
        return;
      }
      o.style.transition = 'opacity .1s';
      o.style.setProperty('--o', '0');
      setTimeout(() => {
        if (mine !== closings || current >= 0) {
          o.style.transition = '';
          return;
        }
        const offset = (room.phone ? PLACES_PHONE : PLACES_WIDE)[i][0];
        o.style.transition = 'none';
        set(o, x + (offset < 0 ? -30 : offset > 60 ? 30 : 0), y + 10, 0.95, 0);
        void o.offsetWidth;
        o.style.transition = 'transform .46s cubic-bezier(.2,.75,.2,1),opacity 0s';
        set(o, x, y, 1, 1);
        settled(500);
      }, 220 + (i === 1 ? 90 : 0));
    });
  }

  /** The pressed one stands in the middle of the free room, the two others wait at its sides; round and round. */
  function standBeside(before: number | null) {
    closings++;
    stickers.forEach((o) => (o.style.transition = ''));
    const { w, h, phone } = room;
    const free = phone ? w : card.offsetLeft;
    const centre = free / 2;
    const above = h - (phone ? trayHeight() : 0);
    const y = phone ? 14 + (above - 41) / 2 : h * 0.49;
    stickers.forEach((o, i) => {
      const side = ((i - current + 4) % 3) - 1;
      const W = turned[i].offsetWidth;
      const H = turned[i].offsetHeight;
      const big = phone ? Math.min((above - 49) / H, (w * [0.7, 0.77, 0.64][i]) / W) : Math.min((free * 0.56) / W, (h * 0.56) / H, 1.75);
      const small = big * (phone ? 0.7 : 0.62);
      let x = centre - (side || i !== 2 ? 0 : W * big * 0.06);
      if (side < 0) x = phone ? 26 - (W * small) / 2 : 40 - (W * small) / 2 + free * 0.05;
      if (side > 0) x = phone ? w - 26 + (W * small) / 2 : free - 40 + (W * small) / 2 - free * 0.05;
      const sideBefore = before === null ? side : ((i - before + 4) % 3) - 1;
      if (Math.abs(side - sideBefore) === 2) {
        o.style.transition = 'none';
        set(o, side < 0 ? -W : free + W, y, small, 0);
        void o.offsetWidth;
        o.style.transition = '';
      }
      stands[i] = { side, x, big, small };
      const behindCard = !phone && side > 0;
      set(o, behindCard ? free + (W * small) / 2 + 30 : x, y, side ? small : big, behindCard ? 0 : side ? 0.38 : 1);
    });
  }

  let typings = 0;
  async function typeLetters() {
    const mine = ++typings;
    letters.forEach((l) => (l.style.visibility = 'hidden'));
    await wait(380);
    for (const l of letters) {
      if (mine !== typings) return;
      l.style.visibility = '';
      await wait(140);
    }
  }

  /** Opens card k (counted round), or closes with -1. direction: 1 forwards, -1 back. */
  function go(k: number, direction = 1) {
    if (!has('ready')) return;
    const was = current;
    current = k < 0 ? -1 : k % 3;
    if (current < 0 && was < 0) return;
    const open = current >= 0;
    state('open', open);
    root.toggleAttribute('data-about-open', open);
    put('in', `${direction * 18}px`);
    stickers.forEach((o, i) => {
      o.removeAttribute('data-peek');
      o.toggleAttribute('data-sel', i === current);
      // the two at the edges are for finger and mouse; keys go on to the card
      o.tabIndex = open && i !== current ? -1 : 0;
    });
    texts.forEach((t, i) => t.toggleAttribute('data-on', i === current));
    dots.forEach((d, i) => d.toggleAttribute('data-on', i === current));
    scroller.scrollTop = 0;
    if (current === 0 && !calm) typeLetters();
    if (!open) {
      if (byKeyboard) stickers[was].focus({ preventScroll: true });
      else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      goHome(was);
      return;
    }
    // arrow keys take the focus along, so that it never stays behind on a sticker at the edge
    if (document.activeElement !== stickers[current] && stickers.some((o) => o === document.activeElement)) stickers[current].focus({ preventScroll: true });
    standBeside(was < 0 ? null : was);
    pressed = true;
    state('knows', true);
    nudge();
  }
  const forwards = () => go(current + 1, 1);
  const back = () => go(current + 2, -1);

  /* pressing and keys */
  stickers.forEach((o, i) =>
    o.addEventListener('click', (e) => {
      e.stopPropagation();
      if (i !== current) go(i, current >= 0 && (i - current + 3) % 3 === 2 ? -1 : 1);
    }, { signal }),
  );
  one('next').addEventListener('click', forwards, { signal });
  one('previous').addEventListener('click', back, { signal });
  one('close').addEventListener('click', () => go(-1), { signal });
  document.addEventListener('click', (e) => {
    if (current >= 0 && e.target instanceof Element && !e.target.closest('[data-part="card"],[data-part="sticker"],[data-part="hello-phone"]')) go(-1);
  }, { signal });
  addEventListener('pointerdown', () => {
    byKeyboard = false;
    state('kb', false);
  }, { capture: true, signal });
  addEventListener('keydown', (e) => {
    byKeyboard = true;
    state('kb', true);
    if (current < 0) return;
    if (e.key === 'Escape') go(-1);
    if (e.key === 'ArrowRight') forwards();
    if (e.key === 'ArrowLeft') back();
  }, { signal });

  /* swiping: on a phone the three move with the finger, each towards the place it would take */
  let finger: { x: number; y: number; t: number; on: boolean; d: number } | null = null;
  let nudged = false;
  let swipedAt = -1e4;
  const drag = (v: number) => {
    if (innerWidth > PHONE || current < 0 || !stands[current]) {
      put('dx', `${v}px`);
      return;
    }
    const middle = stands[current];
    const next = stands.findIndex((s) => s.side === (v < 0 ? 1 : -1));
    const other = stands.findIndex((s) => s.side === (v < 0 ? -1 : 1));
    const k = Math.min(1, Math.abs(v) / Math.abs(stands[next].x - middle.x));
    const place = (i: number, x: number, s: number, opacity: number) => {
      stickers[i].style.setProperty('--x', `${x}px`);
      stickers[i].style.setProperty('--s', String(s));
      stickers[i].style.setProperty('--o', String(opacity));
    };
    place(current, middle.x + v, mix(middle.big, middle.small, k), mix(1, 0.38, k));
    place(next, mix(stands[next].x, middle.x, k), mix(stands[next].small, stands[next].big, k), mix(0.38, 1, k));
    place(other, stands[other].x + v * 0.6, stands[other].small, 0.38);
  };
  const down = (e: TouchEvent) => {
    if (current < 0 || e.touches.length > 1 || (innerWidth > PHONE && !(e.target as Element).closest('[data-part="main"]'))) return;
    finger = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, on: false, d: 0 };
  };
  const move = (e: TouchEvent) => {
    if (!finger) return;
    const dx = e.touches[0].clientX - finger.x;
    const dy = e.touches[0].clientY - finger.y;
    if (!finger.on) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        finger = null;
        return;
      }
      finger.on = true;
      state('drag', true);
      nudged = true;
    }
    drag(dx);
    finger.d = dx;
  };
  const up = (e: TouchEvent) => {
    if (!finger) return;
    const f = finger;
    finger = null;
    state('drag', false);
    drag(0);
    if (!f.on) return;
    swipedAt = e.timeStamp;
    const speed = Math.abs(f.d) / (e.timeStamp - f.t);
    if (Math.abs(f.d) > innerWidth * 0.18 || (speed > 0.35 && Math.abs(f.d) > 24)) (f.d < 0 ? forwards : back)();
  };
  const passive = { passive: true, signal };
  for (const area of [main, card]) {
    area.addEventListener('touchstart', down, passive);
    area.addEventListener('touchmove', move, passive);
    area.addEventListener('touchend', up, passive);
    area.addEventListener('touchcancel', up, passive);
  }
  document.addEventListener('click', (e) => {
    if (e.timeStamp - swipedAt < 350) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, { capture: true, signal });
  /** Once, on a phone: the open stickers move a little, to show that they can be swiped. */
  async function nudge() {
    if (nudged || innerWidth > PHONE || calm) return;
    await wait(1000);
    if (nudged || current < 0 || finger || !alive()) return;
    nudged = true;
    drag(-46);
    await wait(360);
    if (!finger && current >= 0 && alive()) drag(0);
  }

  addEventListener('resize', () => {
    if (!has('ready')) return;
    newRoom();
    if (current < 0) atHome();
    else standBeside(null);
  }, { signal });

  /* the opening: ten works of one size on one centre, each simply appears in its place; then the portrait flies into the name */
  const played: Animation[] = [];
  const animate = (el: Element, frames: Keyframe[], how: KeyframeAnimationOptions) => {
    const a = el.animate(frames, { fill: 'both', ...how });
    played.push(a);
    return a;
  };

  async function play() {
    state('wipe', true);
    void page.offsetWidth;
    state('wipe', false);
    room = measure();
    const { w, h, phone, f, y } = room;
    const workW = Math.round(Math.min(h * (phone ? 0.52 : 0.6) * 0.75, w * 0.72));
    const workH = Math.round(workW / 0.75);
    put('work-w', `${workW}px`);
    put('work-h', `${workH}px`);
    if (calm) {
      atHome();
      for (const s of ['on', 'ready', 'lit', 'landed']) state(s, true);
      return;
    }
    stickers.forEach((o) => (o.style.transition = 'none'));
    atHome();
    stickers.forEach((o) => o.style.setProperty('--o', '0'));
    letters.forEach((l) => (l.style.visibility = 'hidden'));

    // the first work shows as soon as it is there; the opening runs once the first five are there, the rest load meanwhile
    await decoded(works[0]);
    if (!alive()) return;
    works[0].style.cssText = `opacity:1;transform:rotate(${TURNS[0]}deg)`;
    state('on', true);
    const seen = performance.now();
    const rest = Promise.all([portrait, ...stickers.flatMap((o) => [...o.querySelectorAll('img')]), ...works.slice(WORKS_FIRST)].map(decoded));
    await Promise.all([...works.slice(1, WORKS_FIRST).map(decoded), document.fonts.ready]);
    if (!alive()) return;
    works[0].style.cssText = '';
    const lead = -Math.min(150, performance.now() - seen);
    works.forEach((c, i) => {
      const there = { opacity: 1, transform: `rotate(${TURNS[i]}deg)` };
      animate(c, [there, there], { duration: 1, fill: 'forwards', delay: i ? 150 + i * STEP + lead : 0 });
    });
    const dealt = 150 + (WORKS - 1) * STEP + 90 + lead;
    animate(pile, [{ transform: `scale(${DRIFT_FROM})` }, { transform: `scale(${DRIFT_TO})` }], { duration: dealt + HOLD, easing: 'linear' });
    await wait(dealt + 120);
    if (!alive()) return;

    // under the portrait the others straighten and go, so that it stands alone
    works.slice(0, -1).forEach((c, i) =>
      animate(c, [{ opacity: 1, transform: `rotate(${TURNS[i]}deg)` }, { opacity: 0, transform: 'rotate(0deg)' }], { duration: 260, easing: 'ease-out' }),
    );
    await wait(HOLD - 120);
    await rest;
    if (!alive()) return;

    // from the middle of the face to the middle of the circle: sideways, downwards and size each on their own curve, so the way is an arc
    const plate = one('plate');
    const circle = one('face').getBoundingClientRect();
    const mw = workW * PORTRAIT_WIDER;
    const side = (mw - workW) / 2;
    const d = FACE.d * mw;
    const faceX = FACE.x * mw;
    const faceY = FACE.y * workH;
    const cx = faceX + d / 2;
    const cy = faceY + d / 2;
    const end = circle.width / d;
    const half = DRIFT_TO * 0.34 + end * 0.66;
    const fromX = w / 2 + (cx - mw / 2) * DRIFT_TO;
    const fromY = h / 2 + (cy - workH / 2) * DRIFT_TO;
    const toX = circle.left + circle.width / 2;
    const toY = circle.top + circle.width / 2;
    portrait.style.transformOrigin = `${cx}px ${cy}px`;
    plate.style.transformOrigin = `${cx + 30}px ${cy + 30}px`;
    animate(one('across'), [{ transform: `translateX(${fromX - cx}px)` }, { transform: `translateX(${toX - cx}px)` }], { duration: FLIGHT, easing: 'cubic-bezier(.5,0,.12,1)' });
    animate(one('down'), [{ transform: `translateY(${fromY - cy}px)` }, { transform: `translateY(${toY - cy}px)` }], { duration: FLIGHT, easing: 'cubic-bezier(.62,-.04,.2,1)' });
    const cut = (t: number, r: number, b: number, l: number, round: number) => `inset(${t}px ${r}px ${b}px ${l}px round ${round}px)`;
    const roundFace = [faceY, mw - faceX - d, workH - faceY - d, faceX];
    const way = (margin: number, edge: (scale: number) => number): Keyframe[] => {
      const circleAt = (scale: number) => {
        const [t, r, b, l] = roundFace.map((v) => v + margin - edge(scale));
        return cut(t, r, b, l, d / 2 + edge(scale));
      };
      const m = margin - edge(DRIFT_TO);
      return [
        { opacity: 1, transform: `scale(${DRIFT_TO})`, clipPath: cut(m, m + side, m, m + side, 3) },
        { opacity: 1, transform: `scale(${half})`, clipPath: circleAt(half), offset: 0.62 },
        { opacity: 1, transform: `scale(${end})`, clipPath: circleAt(end) },
      ];
    };
    const flight = { duration: FLIGHT, easing: 'cubic-bezier(.36,.07,.12,1)' };
    animate(plate, way(30, (scale) => 1.5 / scale), flight);
    animate(portrait, way(0, () => 0), flight).onfinish = () => {
      if (!alive()) return;
      state('lit', true);
      state('landed', true);
    };
    works[WORKS - 1].getAnimations().forEach((a) => a.cancel());

    // while it still stands in front, the three come up behind it, one after the other, in their places
    const spots = places();
    const comeUp = (i: number, delay: number) => {
      const at = (s: number, dy: number) => `translate3d(${spots[i][0]}px,${spots[i][1] + dy}px,0) scale(${s})`;
      animate(stickers[i], [{ opacity: 1 }, { opacity: 1 }], { duration: 1, fill: 'forwards', delay });
      animate(stickers[i], [{ transform: at(0.955, 5) }, { transform: at(1, 0) }], { duration: 420, delay, easing: 'cubic-bezier(.2,.75,.2,1)' });
    };
    const first = FLIGHT * 0.27;
    comeUp(0, first);
    comeUp(2, first + 120);
    comeUp(1, first + 240);
    await wait(first + 540);
    if (!alive()) return;
    typeLetters();
    await wait(FLIGHT - first - 540 + 420 + 260);
    if (!alive()) return;

    // hand over: the resting places are the same as the last picture of the opening, so nothing may move
    const now = measure();
    if (Math.abs(now.y - y) > 1 || Math.abs(now.f - f) > 0.004 || Math.abs(now.w - w) > 1) {
      stickers.forEach((o, i) => set(o, spots[i][0], spots[i][1], f / now.f, 1));
      put('f', now.f);
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => alive() && current < 0 && atHome())));
    }
    stickers.forEach((o) => o.style.setProperty('--o', '1'));
    void page.offsetWidth;
    played.forEach((a) => a.cancel());
    void page.offsetWidth;
    state('lit', true);
    state('landed', true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!alive()) return;
        stickers.forEach((o) => (o.style.transition = ''));
        state('ready', true);
      }),
    );
    await wait(60);

    // until the first press the bubbles come and go, first quickly, then with long rests
    const idle = () => alive() && current < 0 && !pressed;
    await wait(900);
    for (let round = 0; idle(); round++) {
      for (const o of stickers) {
        if (!idle()) break;
        if (document.hidden || stickers.some((x) => x.matches(':hover'))) {
          await wait(400);
          continue;
        }
        o.toggleAttribute('data-peek', true);
        await wait(round ? 1700 : 1250);
        o.removeAttribute('data-peek');
        await wait(round ? 2600 : 150);
      }
      await wait(round ? 0 : 3200);
    }
  }

  const typing = calm ? undefined : setInterval(() => has('ready') && !document.hidden && current !== 0 && typeLetters(), 8200);
  play();

  return () => {
    ending.abort();
    clearInterval(typing);
    typings++;
    closings++;
    played.forEach((a) => a.cancel());
    root.removeAttribute('data-about-open');
  };
}
