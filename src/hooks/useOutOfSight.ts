import { useEffect, useRef } from 'react';

/*
 * On a phone or tablet a page that is out of sight (Home Screen, another app or
 * tab) must not listen on: the recording ends as if stop had been pressed, and
 * what was said is kept. It is sent once the page is seen again, because the
 * phone freezes hidden pages and would cut a request in half.
 * On a computer people dictate while they read in another tab: nothing ends there.
 */
export const outOfSight = () => document.hidden && window.matchMedia('(pointer: coarse)').matches;

/** Resolves at once, or as soon as a page that is out of sight is seen again. */
export const whenSeen = () =>
  new Promise<void>((resolve) => {
    if (!outOfSight()) return resolve();
    const seen = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', seen);
      resolve();
    };
    document.addEventListener('visibilitychange', seen);
  });

/** Calls the newest `leave` when the page goes out of sight. */
export function useOutOfSight(leave: () => void) {
  const latest = useRef(leave);
  useEffect(() => {
    latest.current = leave;
  });
  useEffect(() => {
    const check = () => outOfSight() && latest.current();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
}
