import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { comicwox } from '../texts/comicwox';
import { Film, play } from './Film';
import { PICTURES } from './pictures';
import { Shares, StepHead } from './Step';
import { useStages } from './useStages';
import s from './comicwox.module.css';

const texts = comicwox.refinement;
const NAMES = [...texts.versions, texts.last].map((v) => v.name);
const LAST = NAMES.length - 1;
const WAITS = [1900, 1500, 1200, 900, 700, 550, 420, 420];

/** Nine versions of one cover under a slider; the last one is a film. */
export const Versions: React.FC<{ number: number }> = ({ number }) => {
  const { frame, now, seen, calm, choose } = useStages(NAMES.length, WAITS);
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!film.current) return;
    if (calm) film.current.controls = now === LAST;
    else if (now === LAST && seen) play(film.current);
    else film.current.pause();
  }, [now, seen, calm]);
  const label = `${now + 1} ${texts.of} ${NAMES.length}: ${NAMES[now]}`;

  return (
    <section id="refinement" className={`${s.part} ${s.beside} ${s.slow}`}>
      <div>
        <StepHead number={number} texts={texts} />
        <label className={s.slider}>
          <span>{label}</span>
          <span className={s.track} style={{ '--at': now / LAST } as React.CSSProperties}>
            <input type="range" min={1} max={NAMES.length} step={1} value={now + 1} aria-label={texts.sliderLabel} aria-valuetext={label} onChange={(e) => choose(Number(e.target.value) - 1)} />
            <span className={s.rail} aria-hidden>
              <i className={s.filled} />
              {NAMES.map((name, i) => (
                <i key={name} className={`${s.stop} ${i <= now ? s.passed : ''}`} style={{ '--stop': i / LAST } as React.CSSProperties} />
              ))}
              <i className={s.knob} />
            </span>
          </span>
        </label>
        <Shares texts={texts} />
      </div>
      <div ref={frame} className={s.frame}>
        {texts.versions.map((v, i) => (
          <Image key={v.file} className={i <= now ? s.on : undefined} src={PICTURES + v.file} width={800} height={1000} alt={v.description} aria-hidden={i !== now} unoptimized />
        ))}
        <Film ref={film} led film={texts.last} className={now === LAST ? s.on : undefined} />
      </div>
    </section>
  );
};
