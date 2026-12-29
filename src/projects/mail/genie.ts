/* eslint-disable */
/* The window is pulled out of a button, and drawn back into it, as on a Mac. No library.
   The window can't be bent in a browser, so a copy of it is cut into thin strips; every strip is moved down out of the button
   and made as wide as the funnel is at its height. The strips are pictures only: the real window lies unseen below and takes over at the end.
   genie(win, button, 'out' | 'in') -> Promise. */
type Way = 'out' | 'in';
type Sides = { left: number; right: number };
type Pieces = { host: HTMLElement; strips: HTMLElement[]; shade: HTMLElement; H: number; scrolled: [HTMLElement, number, number][] };
const mix = (a: number, b: number, p: number) => a + (b - a) * p, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (p: number) => p * p * (3 - 2 * p);
/* a spring from 1 to 0 that goes a little past it: t in ms, w how quick, z how soon it is calm */
const spring = (t: number, w: number, z: number) => { if (t <= 0) return 1; const q = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * t) * (Math.cos(q * t) + z * w / q * Math.sin(q * t)) };
const OUT = 760, IN = 430;
function build(win: HTMLElement, W: DOMRect): Pieces {
  const H = innerWidth <= 600 ? 12 : 8, n = Math.ceil(W.height / H), host = document.createElement('div'), copy = win.cloneNode(true) as HTMLElement;
  host.setAttribute('aria-hidden', 'true'); host.inert = true; host.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;overflow:hidden';
  copy.querySelectorAll('[data-part="cell"],[data-part="mirror"],[data-part="slot"],[data-part="ghost"],[data-pull]').forEach(x => x.remove()); copy.removeAttribute('role');
  copy.querySelectorAll('[name]').forEach(x => x.removeAttribute('name')); for (const state of ['closed', 'glides', 'plays', 'held', 'pulled']) copy.removeAttribute(`data-${state}`); copy.querySelectorAll('[data-part]').forEach(x => x.removeAttribute('data-part')); copy.removeAttribute('data-part');
  Object.assign(copy.style, { position: 'absolute', left: 0, width: W.width + 'px', height: W.height + 'px', transition: 'none', transform: 'none', boxShadow: '0 0 0 8px var(--card)', background: 'var(--card)', visibility: 'inherit', opacity: 1, margin: 0 });
  const shade = document.createElement('div'); shade.style.cssText = `position:absolute;left:${W.left}px;top:${W.top}px;width:${W.width}px;height:${W.height}px;border-radius:${getComputedStyle(win).borderRadius};box-shadow:${getComputedStyle(win).boxShadow};opacity:0`; host.append(shade);
  const from = [...win.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')], strips: HTMLElement[] = [], scrolled: [HTMLElement, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'), c = copy.cloneNode(true) as HTMLElement, h = Math.min(H + 1, W.height - i * H)   /* one more than its share: no gap can show between two strips */; s.style.cssText = `position:absolute;left:0;top:0;width:${W.width}px;height:${h}px;transform-origin:0 0;will-change:transform;visibility:hidden`;
    c.style.top = -i * H + 'px'; if (i * H < 20 || (i + 1) * H > W.height - 20) c.style.boxShadow = 'none';   /* the round corners stay round */ [...c.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')].forEach((x, k) => { x.value = from[k].value; x.tabIndex = -1 }); s.append(c); host.append(s); strips.push(s);
  }
  from.forEach((x, k) => { if (x.scrollTop) strips.forEach(s => scrolled.push([s, k, x.scrollTop])) }); return { host, strips, shade, H, scrolled };
}
/* one moment. slide: 1 = everything still in the button, 0 = in place. pull: 1 = a full funnel, 0 = straight sides */
function draw(g: Pieces, W: DOMRect, B: Sides, neck: number, slide: number, pull: number, shade: number) {
  const D = W.bottom - neck, dpr = devicePixelRatio || 1; g.shade.style.opacity = String(shade);
  /* the sides swing past their place by 14 px at most, however far the button is */
  pull = Math.max(pull, -14 / Math.max(14, Math.abs(B.left - W.left), Math.abs(B.right - W.right)));
  const sides = (y: number) => { const f = pull * (1 - smooth(clamp((y - neck) / (D * .92)))); return [mix(W.left, B.left, f), mix(W.right, B.right, f)] };
  g.strips.forEach((s, i) => {
    const y = Math.round((W.top + i * g.H - slide * D) * dpr) / dpr; if (y + g.H <= neck) { s.style.visibility = 'hidden'; return }
    const [l, r] = sides(y), [l2, r2] = sides(y + g.H), w = (r - l + r2 - l2) / 2, a = w / W.width, c = (l2 + r2 - l - r) / 2 / g.H, x = (l + r - w) / 2;
    /* the strip leans as the curve does and is cut exactly along both its edges, so they run through without steps. (Bending it with a perspective is shorter, but Safari tears it.) */
    const u = (X: number, v: number) => ((X - x - c * v) / a).toFixed(2) + 'px', t = Math.max(0, neck - y), b = Math.min(g.H + 1, W.height - i * g.H), at = (p: number, q: number, v: number) => p + (q - p) * v / g.H;
    s.style.visibility = 'visible'; s.style.clipPath = `polygon(${u(at(l, l2, t), t)} ${t}px,${u(at(r, r2, t), t)} ${t}px,${u(at(r, r2, b), b)} ${b}px,${u(at(l, l2, b), b)} ${b}px)`;
    s.style.transform = `matrix(${a},0,${c},1,${x},${y})`;
  });
}
const at: Record<Way, (t: number) => [number, number, number]> = { out: t => [spring(t, .0092, .74), spring(t - 150, .0105, .62), smooth(clamp((t - 420) / 260))], in: t => { const p = t / IN; return [Math.pow(clamp((p - .16) / .84), 1.9), smooth(clamp(p / .5)), 1 - clamp(p / .2)] } };
export async function genie(win: HTMLElement, button: HTMLElement, way: Way) {
  const W = win.getBoundingClientRect(), b = button.getBoundingClientRect(), over = b.bottom > W.top + 8, B = { left: b.left + 3, right: b.right - 3 }, neck = over ? W.top : b.bottom - 2;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { await win.animate([{ opacity: way === 'out' ? 0 : 1 }, { opacity: way === 'out' ? 1 : 0 }], { duration: 120 }).finished; return }
  const g = build(win, W); win.parentNode!.append(g.host); g.scrolled.forEach(([strip, k, top]) => { strip.querySelectorAll('input,textarea')[k].scrollTop = top }); win.style.visibility = 'hidden'; const moment = (t: number): [number, number, number] => { const [s, p, d] = at[way](t); return over ? [Math.max(0, s), Math.max(0, p), d] : [s, p, d] };   /* a window as big as the screen may not swing past its edge */
  draw(g, W, B, neck, ...moment(0));
  /* two pictures' time for the browser to get the strips ready; only then the clock starts */
  for (let i = 0; i < 2; i++) await new Promise(r => requestAnimationFrame(r)); const T = way === 'out' ? OUT : IN, t0 = performance.now();
  /* the button gives way as the window leaves it or comes in */
  button.animate(way === 'out' ? [{ transform: 'scale(1)' }, { transform: 'scale(.92,.86)', offset: .2 }, { transform: 'scale(1.03)', offset: .55 }, { transform: 'scale(1)' }] : [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: .62 }, { transform: 'scale(1.06,.9)', offset: .8 }, { transform: 'scale(1)' }], { duration: way === 'out' ? 520 : 560, easing: 'ease-out' });
  await new Promise<void>(done => { const step = (now: number) => { const t = now - t0; if (t >= T) return done(); draw(g, W, B, neck, ...moment(Math.max(0, t))); requestAnimationFrame(step) }; requestAnimationFrame(step) });
  if (way === 'out') win.style.visibility = ''; g.host.remove(); if (way === 'in') win.style.visibility = '';
}
