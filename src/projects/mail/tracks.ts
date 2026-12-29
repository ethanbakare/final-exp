/** What both ways of the letter are made of: every part has one track per property, all on one clock, so that nothing drifts apart. Times in milliseconds. */
export type Frame = Keyframe & { at: number };
/** A movement of the letter. emptied: nobody sees the fields now. It ends by itself, or at once when cut short. */
export type Movement = (root: HTMLElement, emptied: () => void, cut: AbortSignal) => Promise<void>;

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const within = (p: number) => Math.min(1, Math.max(0, p));
export const soft = (p: number) => p * p * (3 - 2 * p);

/** One frame for every sixtieth of a second between two moments; p goes from 0 to 1. */
export const run = (start: number, end: number, frame: (p: number) => Keyframe): Frame[] => {
  const n = Math.round((end - start) / (1000 / 60));
  return Array.from({ length: n + 1 }, (_, i) => ({ at: mix(start, end, i / n), ...frame(i / n) }));
};

export function tracks(end: number) {
  const all: Animation[] = [];
  return {
    track(el: HTMLElement, ...frames: (Frame | Frame[])[]) {
      const k = frames.flat();
      if (k[0].at > 0) k.unshift({ ...k[0], at: 0, easing: 'linear' });
      if (k[k.length - 1].at < end) k.push({ ...k[k.length - 1], at: end });
      all.push(el.animate(k.map(({ at, ...r }) => ({ ...r, offset: at / end })), { duration: end, fill: 'both' }));
    },
    /** Until all is over. A browser that never says so (the page was put away) is not waited for. */
    over: (cut: AbortSignal) =>
      new Promise<void>((done) => {
        if (cut.aborted) return done();
        cut.addEventListener('abort', () => done(), { once: true });
        setTimeout(done, end + 700);
        all[all.length - 1].finished.then(() => done(), () => done());
      }),
    clear: () => all.forEach((a) => a.cancel()),
  };
}
