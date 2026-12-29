/**
 * An iPhone drops the click of a tap when something on the page becomes visible at that
 * moment. If a finger was lifted on a control inside `root` (the whole page if none is
 * given) and no click follows, the control is pressed here; a late click of that same tap
 * is ignored. A finger that only stops a rolling page presses nothing, and links are left
 * to the phone, except those marked data-sure. Returns the function that stops it.
 */
const CONTROLS = 'button,summary,label,input[type=checkbox],a[data-sure]';

export function startSureTap(root: HTMLElement = document.body): () => void {
  let start: { el: HTMLElement; x: number; y: number; t: number } | null = null;
  let timer: number | undefined;
  let pressed: HTMLElement | null = null;
  let pressedAt = 0;
  let scrolledAt = -1e9;

  const down = (e: PointerEvent) => {
    clearTimeout(timer);
    pressed = null;
    start = null;
    if (e.pointerType === 'mouse' || !e.isPrimary || performance.now() - scrolledAt <= 250) return;
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(CONTROLS) : null;
    if (el && root.contains(el)) start = { el, x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const move = (e: PointerEvent) => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) start = null;
  };
  const cancel = () => {
    start = null;
  };
  const scroll = () => {
    start = null;
    scrolledAt = performance.now();
  };
  const up = (e: PointerEvent) => {
    const tap = start;
    start = null;
    if (!tap || e.timeStamp - tap.t > 500) return;
    timer = window.setTimeout(() => {
      if (!tap.el.isConnected || (tap.el as HTMLButtonElement).disabled || tap.el.closest('[inert]')) return;
      pressed = tap.el;
      pressedAt = performance.now();
      tap.el.click();
    }, 140);
  };
  const click = (e: MouseEvent) => {
    if (!e.isTrusted) return;
    clearTimeout(timer);
    const target = e.target as Node;
    if (pressed && performance.now() - pressedAt < 700 && (pressed.contains(target) || target.contains(pressed))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    pressed = null;
  };

  const passive = { capture: true, passive: true };
  window.addEventListener('pointerdown', down, passive);
  window.addEventListener('pointermove', move, passive);
  window.addEventListener('pointercancel', cancel, passive);
  window.addEventListener('scroll', scroll, passive);
  window.addEventListener('pointerup', up, passive);
  window.addEventListener('click', click, true);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('pointerdown', down, true);
    window.removeEventListener('pointermove', move, true);
    window.removeEventListener('pointercancel', cancel, true);
    window.removeEventListener('scroll', scroll, true);
    window.removeEventListener('pointerup', up, true);
    window.removeEventListener('click', click, true);
  };
}
