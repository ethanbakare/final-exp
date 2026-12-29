import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { NearScreen } from '../shared/NearScreen';
import { comicwox } from '../texts/comicwox';
import { PICTURES } from './pictures';
import s from './wall.module.css';

const { end } = comicwox;

/** The end: rows of posters pass sideways. Once enough of them is seen, the dark rises and the last words come, one time. */
export const Wall: React.FC = () => {
  const wall = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!wall.current) return;
    const watch = new IntersectionObserver((e) => setSeen(e[e.length - 1].isIntersecting));
    watch.observe(wall.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!wall.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setWaiting(true);
    let timer: number | undefined;
    const watch = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      watch.disconnect();
      timer = window.setTimeout(() => setWaiting(false), 450);
    }, { threshold: 0.35 });
    watch.observe(wall.current);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section ref={wall} className={`${s.wall} ${seen && !paused ? s.moving : ''} ${waiting ? s.waiting : ''}`}>
      <NearScreen once margin="1500px" className={s.behind}>
        {end.rows.map((row, r) => (
          <div key={r} className={`${s.posters} ${r === 1 ? s.back : ''}`} aria-hidden="true">
            {/* twice, so that the end of the row runs into its beginning */}
            {[0, 1].map((copy) => (
              <div key={copy}>
                {row.map((file, i) => (
                  <Image key={i} src={PICTURES + file} width={280} height={350} alt="" loading="eager" unoptimized />
                ))}
              </div>
            ))}
          </div>
        ))}
      </NearScreen>
      <div className={s.last}>
        <h2>{end.title}</h2>
        <p>{end.text}</p>
        {/* plain links, so that Back returns to the same place on this page */}
        <a className={s.go} href={end.more.href} data-sure>{end.more.text}</a>
        <a className={s.read} href={end.read.href} data-sure>{end.read.text}</a>
      </div>
      <button type="button" className={s.pause} onClick={() => setPaused(!paused)}>{paused ? end.play : end.pause}</button>
    </section>
  );
};
