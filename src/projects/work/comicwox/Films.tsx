import React, { useEffect, useRef } from 'react';
import { comicwox } from '../texts/comicwox';
import { Film, play } from './Film';
import s from './comicwox.module.css';

const { films } = comicwox;

/** A row of films. The first two show the same movement, so the second one follows the first. */
export const Films: React.FC = () => {
  const row = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const [a, b] = [first.current, second.current];
    if (!row.current || !a || !b || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const watch = new IntersectionObserver((seen) => {
      const now = seen[seen.length - 1].isIntersecting;
      [a, b].forEach((film) => (now ? play(film) : film.pause()));
    }, { threshold: 0.1 });
    watch.observe(row.current);
    const inStep = setInterval(() => {
      const apart = Math.abs(b.currentTime - a.currentTime);
      if (!a.paused && apart > 0.07 && apart < 4 && b.readyState > 2 && !b.seeking) b.currentTime = a.currentTime;
    }, 600);
    return () => {
      watch.disconnect();
      clearInterval(inStep);
    };
  }, []);

  return (
    <section className={s.part}>
      <div className={s.words}>
        <h2>{films.title}</h2>
        <p>{films.text}</p>
      </div>
      <div ref={row} className={s.films} tabIndex={0} role="group" aria-label={films.title}>
        {films.list.map((f, i) => (
          <figure key={f.film}>
            <Film ref={[first, second][i]} led={i < 2} film={f} />
            <figcaption>{f.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};
