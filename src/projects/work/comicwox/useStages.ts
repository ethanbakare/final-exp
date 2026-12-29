import { useCallback, useEffect, useRef, useState } from 'react';
import { useCalm } from './useCalm';

/**
 * Pictures that follow each other by themselves while their frame is seen, and stay at the last one.
 * They start again when the frame comes back, until a visitor chooses one: then that one stays.
 * `waits[i]`, or the one number, is how long picture i stands, in milliseconds.
 */
export function useStages(count: number, waits: number | readonly number[]) {
  const frame = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const [now, setNow] = useState(0);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (calm) setNow(count - 1);
  }, [calm, count]);

  useEffect(() => {
    if (!frame.current) return;
    const watch = new IntersectionObserver((e) => setSeen(e[e.length - 1].isIntersecting), { threshold: 0.4 });
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);

  const running = seen && !held && !calm;
  useEffect(() => {
    if (running) setNow(0);
  }, [running]);
  useEffect(() => {
    if (!running || now === count - 1) return;
    const timer = setTimeout(() => setNow(now + 1), typeof waits === 'number' ? waits : waits[now]);
    return () => clearTimeout(timer);
  }, [running, now, count, waits]);

  const choose = useCallback((i: number) => {
    setHeld(true);
    setNow(i);
  }, []);
  return { frame, now, seen, calm, choose };
}
