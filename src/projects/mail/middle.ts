/** The letter's way into the envelope while the keyboard is up and the envelope's own row is hidden: the envelope comes to the
 *  middle from above and opens; the message rises behind it, gets smaller, and is drawn down into it as a window into its button. */
import { mix, run, soft, tracks, within, type Frame, type Movement } from './tracks';

const END = 3140;
type Span = [start: number, end: number];
const COME: Span = [0, 440], OPEN: Span = [350, 720], RISE: Span = [540, 1100], IN: Span = [1140, 1640], SHUT: Span = [1570, 1890], UP: Span = [1660, 1960];
const PRESS = 1960, SHINE: Span = [2030, 2460], LEAVE: Span = [2440, 2690], BACK = 2680;
/** In the drawing, 48 x 60: where the envelope begins and ends, the tip of its open flap, and how wide a letter fits. */
const MOUTH = 25.5, FOOT = 60, TIP = 6, FITS = 32;

/** The envelope at the top can be seen, all of it. */
export function envelopeSeen(root: HTMLElement) {
  const r = root.querySelector('[data-part="fly"]')!.getBoundingClientRect();
  const view = window.visualViewport;
  const top = view?.offsetTop ?? 0;
  return r.width > 0 && r.top >= top - 1 && r.bottom <= top + (view?.height ?? innerHeight) + 1;
}

export const middle: Movement = async (root, emptied, cut) => {
  const { track, over, clear } = tracks(END);
  const all = document.createElement('div'); // everything drawn for this, taken away together
  all.setAttribute('aria-hidden', 'true');
  all.inert = true;
  try {
    if (!draw(root, all, track)) return;
    emptied();
    await over(cut);
  } finally {
    clear();
    all.remove();
  }
};

/** false: there is no room to show anything. */
function draw(root: HTMLElement, all: HTMLElement, track: ReturnType<typeof tracks>['track']) {
  const part = (name: string, inside: ParentNode = root) => inside.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const sheet = part('sheet');
  const place = sheet.parentElement!;
  const s = sheet.getBoundingClientRect();
  const lip = 5.853; // the stripe above the sheet belongs to the letter
  const w = s.width;
  const h = s.height + lip;
  const top = part('box').getBoundingClientRect().top + 16 - s.top; // everything from here on is measured from the sheet's upper left corner
  const room = s.height - 2 - top;
  if (room < 60 || !w) return false;
  place.append(all);

  // letter above, open envelope below: together they fill the room
  const z = Math.min(3, room / (FOOT - TIP + 38));
  const W = Math.min(54 * z, (36 * z * w) / h);
  const H = (W * h) / w;
  const low = s.height - 2 - FOOT * z; // where the drawing's upper edge stands when the envelope makes room for the letter
  const mid = (s.height - (MOUTH + FOOT) * z) / 2; // and in the middle
  const restTop = Math.max(top, low + TIP * z - H - 4);

  const layer = (order: number, css: Partial<CSSStyleDeclaration>, parent: HTMLElement = all) => {
    const el = document.createElement('div');
    Object.assign(el.style, { position: 'absolute', zIndex: String(order), pointerEvents: 'none', ...css });
    parent.append(el);
    return el;
  };

  // the letter is a picture of the message, light in the light and dark in the dark
  const fields = [...sheet.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')];
  const scrolled = sheet.querySelector('textarea')!.scrollTop;
  const picture = (parent: HTMLElement) => {
    const copy = sheet.cloneNode(true) as HTMLElement;
    copy.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea').forEach((f, i) => {
      f.removeAttribute('name');
      f.value = fields[i].value;
    });
    copy.querySelectorAll('[data-part]').forEach((el) => el.removeAttribute('data-part'));
    Object.assign(copy.style, { position: 'absolute', left: '0', top: `${lip}px`, width: `${w}px`, height: `${s.height}px`, boxShadow: 'none' });
    parent.append(copy);
    copy.querySelectorAll('textarea').forEach((f) => (f.scrollTop = scrolled)); // a long text stays where it was
    return copy;
  };
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const letter = layer(3, { left: '0', top: `${-lip}px`, width: `${w}px`, height: `${h}px`, transformOrigin: '0 0', borderRadius: '0 0 8px 8px', boxShadow: '0 6px 24px #0003' });
  picture(letter);
  // small, it needs a fine edge against the tray; the strips have the same one, so that nobody sees the one become the other
  const edged = (parent: HTMLElement, y = 0) => layer(0, { left: '0', top: `${y}px`, width: `${w}px`, height: `${h}px`, zIndex: '2', borderRadius: '0 0 8px 8px', boxShadow: `inset 0 0 0 2.5px ${dark ? '#ffffff24' : '#0000001c'}` }, parent);
  const rim = edged(letter);
  rim.style.opacity = '0';

  // the same letter in strips, so that it can get narrow at the envelope's mouth
  const slice = Math.max(6, Math.round((4 * h) / H)); // whole pixels: otherwise each strip's text would be rounded to another place
  const COUNT = Math.ceil(h / slice);
  const at = (i: number) => Math.min(1, (i * slice) / h);
  // there from the beginning, all but unseen: drawn only when they are needed they would hold up a phone in that moment
  const bundle = layer(5, { inset: '0' });
  const strips = Array.from({ length: COUNT }, (_, i) => {
    const strip = layer(0, { left: '0', top: '0', width: `${w}px`, height: `${slice + 2}px`, overflow: 'hidden', transformOrigin: '0 0', opacity: '0' }, bundle);
    picture(strip).style.top = `${lip - i * slice}px`;
    edged(strip, -i * slice);
    return strip;
  });

  // the envelope in two layers: what is behind the letter in the end, and what is before it
  const half = (order: number) => {
    const el = layer(order, { left: `${(w - 48 * z) / 2}px`, top: '0', width: `${48 * z}px`, height: `${60 * z}px`, opacity: '0' });
    const art = layer(0, { left: '0', top: '0', width: '48px', height: '60px', transformOrigin: '24px 43px' }, el);
    art.style.setProperty('zoom', String(z)); // laid out at its size, so that it stays sharp
    const take = (node: Element) => {
      const copy = node.cloneNode(true) as HTMLElement;
      Object.assign(copy.style, { position: 'absolute', left: '0', top: '0', width: '48px', height: '60px' });
      art.append(copy);
      return copy;
    };
    return { el, art, take };
  };
  const cell = part('cell');
  const [body, front] = [cell.children[0], part('pocket', cell).nextElementSibling!];
  const back = half(4);
  const backBody = back.take(body);
  const flapBack = back.take(part('flap-behind'));
  const fore = half(6);
  // the class of the front's soft clip needs its parent's
  const frontHolder = cell.cloneNode(false) as HTMLElement;
  frontHolder.removeAttribute('data-part');
  Object.assign(frontHolder.style, { left: '0', top: '0', opacity: '1' });
  frontHolder.append(front.cloneNode(true));
  fore.art.append(frontHolder);
  const flapFore = fore.take(part('flap-before'));
  const rest = fore.take(part('rest'));
  const shine = layer(1, { left: '0', top: '0', width: '48px', height: '60px', overflow: 'hidden' }, fore.art);
  for (const p of ['mask-image', '-webkit-mask-image']) shine.style.setProperty(p, 'url(/images/mail/envelope-rest.webp)');
  for (const p of ['mask-size', '-webkit-mask-size']) shine.style.setProperty(p, '48px 60px');
  const ray = layer(0, { left: '-30px', top: '10px', width: '16px', height: '64px', background: 'linear-gradient(90deg, #fff0, #ffffffd9, #fff0)' }, shine);

  /* the envelope: from above and small, a little beyond, makes room for the letter, back to the middle, and off as it came */
  const stands = (y: number, scale = 1, opacity = 1) => ({ transform: `translateY(${y}px) scale(${scale})`, opacity });
  for (const { el, art } of [back, fore]) {
    track(
      el,
      run(...COME, (p) => stands(mix(mid - 26 * z, mid, 1 - Math.pow(1 - p, 3)), mix(0.4, 1, 1 - Math.pow(1 - p, 3)) + 0.06 * Math.sin(Math.PI * within((p - 0.4) / 0.6)), within(p * 2.6))),
      run(...RISE, (p) => stands(mix(mid, low, soft(p)))),
      run(...UP, (p) => stands(mix(low, mid, soft(p)))),
      run(...LEAVE, (p) => stands(mix(mid, mid - 22 * z, p * p), mix(1, 0.45, p * p), 1 - within((p - 0.35) / 0.65))),
    );
    // pressed like a button, just as the one at the top
    track(art, { at: PRESS, transform: 'scale(1)', easing: 'cubic-bezier(.3,0,.5,1)' }, { at: PRESS + 130, transform: 'scale(.8)', easing: 'cubic-bezier(.3,0,.3,1)' }, { at: PRESS + 310, transform: 'scale(1.07)', easing: 'ease-in-out' }, { at: PRESS + 440, transform: 'scale(1)' });
  }
  const shown = (from: number, to: number): Frame[] => [{ at: 0, opacity: 0, easing: 'steps(1,end)' }, { at: from, opacity: 1, easing: 'steps(1,end)' }, { at: to, opacity: 0 }];
  track(backBody, shown(OPEN[0], SHUT[1] + 20));
  track(frontHolder, shown(OPEN[0], SHUT[1] + 20));
  track(rest, { at: 0, opacity: 1, easing: 'steps(1,end)' }, { at: OPEN[0], opacity: 0, easing: 'steps(1,end)' }, { at: SHUT[1] + 20, opacity: 1 });
  track(ray, { at: SHINE[0], transform: 'translateX(0px) rotate(18deg)', easing: 'cubic-bezier(.4,0,.4,1)' }, { at: SHINE[1], transform: 'translateX(100px) rotate(18deg)' });
  const turn = (p: number, before: boolean) => {
    const n = Math.round(36 * p);
    return { n, opacity: n < 18 === before ? 1 : 0, easing: 'steps(1,end)' };
  };
  for (const [flap, before] of [[flapFore, true], [flapBack, false]] as const) {
    const k = [...run(...OPEN, (p) => turn(soft(p), before)), ...run(...SHUT, (p) => turn(1 - soft(p), before))];
    track(flap, [{ at: 0, opacity: 0, easing: 'steps(1,end)' }, ...k.map(({ at, opacity, easing }) => ({ at, opacity, easing }) as Frame), { at: SHUT[1] + 20, opacity: 0 }]);
    track(flap.querySelector('b')!, k.map(({ at, n, easing }) => ({ at, easing, transform: `translate(${-((n as number) % 8) * 48}px, ${-((n as number) >> 3) * 60}px)` }) as Frame));
  }

  /* the letter rises behind the envelope and gets smaller */
  track(sheet, { at: 0, opacity: 0, transform: 'none' }, { at: BACK, opacity: 0, transform: 'scale(.08)', easing: 'cubic-bezier(.2,.75,.3,1)' }, { at: BACK + 110, opacity: 1 }, { at: BACK + 320, transform: 'scale(1.018)', easing: 'ease-in-out' }, { at: BACK + 460, opacity: 1, transform: 'none' });
  track(
    letter,
    run(...RISE, (p) => {
      const m = soft(p);
      const size = mix(1, W / w, 1 - Math.pow(1 - m, 1.25));
      return { transform: `translate(${(w * (1 - size)) / 2}px, ${mix(0, restTop + lip, m) - 9 * z * Math.sin(Math.PI * m) * within((restTop - top) / (9 * z))}px) scale(${size})`, opacity: 1, easing: 'linear' };
    }),
    { at: IN[0] - 1, transform: `translate(${(w - W) / 2}px, ${restTop + lip}px) scale(${W / w})`, opacity: 1, easing: 'steps(1,end)' },
    { at: IN[0], transform: `translate(${(w - W) / 2}px, ${restTop + lip}px) scale(${W / w})`, opacity: 0 },
  );
  track(letter, { at: RISE[1] - 260, boxShadow: '0 6px 24px #0003' }, { at: RISE[1], boxShadow: '0 6px 24px #0000' });
  track(rim, { at: RISE[0], opacity: 0 }, { at: RISE[0] + 300, opacity: 1 });

  /* and is drawn into it: the lower edge first, narrow where it passes the mouth */
  const mouth = low + MOUTH * z;
  const inTop = mouth + 4 * z;
  const inHeight = 21.5 * z; // ends well above the foot, or its lower edge would look out under the front
  const edge = (u: number, p: number) => {
    const q = soft(within(p * 1.5 - (1 - u) * 0.5));
    return mix(restTop + u * H, inTop + u * inHeight, q);
  };
  strips.forEach((strip, i) => {
    track(
      strip,
      { at: 0, opacity: 0.004, transform: `translate(${(w - W) / 2}px, ${edge(at(i), 0)}px) scale(${W / w}, ${H / h})`, easing: 'steps(1,end)' },
      run(...IN, (t) => {
        const p = mix(t, t * t, 0.35);
        const a = edge(at(i), p);
        const b = edge(at(i) + slice / h, p);
        const wide = (y: number) => mix(mix(W, FITS * z * 1.12, soft(p)), FITS * z, soft(within((y - (mouth - 30 * z)) / (28 * z))) * within(p * 4));
        const width = wide(a);
        const slant = (50 * (1 - wide(b) / width)).toFixed(3); // each strip is cut along the curve, so its edge has no steps
        return { transform: `translate(${(w - width) / 2}px, ${a}px) scale(${width / w}, ${(b - a) / slice})`, clipPath: `polygon(0% 0%, 100% 0%, ${100 - +slant}% 100%, ${slant}% 100%)`, opacity: 1, easing: 'linear' };
      }),
      // closed in, it goes along with the envelope
      run(UP[0] + 1, UP[1], (p) => ({ transform: `translate(${(w - FITS * z) / 2}px, ${edge(at(i), 1) + mix(0, mid - low, soft(within((p * (UP[1] - UP[0] - 1) + 1) / (UP[1] - UP[0]))))}px) scale(${(FITS * z) / w}, ${(edge(1, 1) - edge(0, 1)) / h})`, clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', opacity: 1, easing: 'steps(1,end)' })),
    );
  });
  // gone before the flap lies on it: a last sliver would look out along the flap's edge
  track(bundle, { at: SHUT[1] - 125, opacity: 1 }, { at: SHUT[1] - 65, opacity: 0 });
  track(part('slot'), { at: RISE[0], opacity: 0 }, { at: RISE[0] + 300, opacity: 1 }, { at: BACK + 60, opacity: 1 }, { at: BACK + 300, opacity: 0 });
  // should the envelope at the top be seen after all, it is gone meanwhile: there is only one
  track(part('fly'), { at: 0, opacity: 1 }, { at: 150, opacity: 0 }, { at: LEAVE[1] - 80, opacity: 0 }, { at: LEAVE[1] + 120, opacity: 1 });

  return true;
}
