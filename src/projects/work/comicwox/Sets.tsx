import React, { useState } from 'react';
import Image from 'next/image';
import { comicwox } from '../texts/comicwox';
import { Film } from './Film';
import { PICTURES } from './pictures';
import { Shares, StepHead } from './Step';
import s from './comicwox.module.css';

const texts = comicwox.production;

/** Whole sets of slides, one set at a time, in a row that rolls sideways. */
export const Sets: React.FC<{ number: number }> = ({ number }) => {
  const [chosen, setChosen] = useState(0);
  return (
    <section id="production" className={`${s.part} ${s.sets}`}>
      <div className={s.words}>
        <StepHead number={number} texts={texts} />
      </div>
      <div className={s.buttons} role="group" aria-label={texts.setsLabel}>
        {texts.sets.map((set, i) => (
          <button key={set.name} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>{set.name}</button>
        ))}
      </div>
      {texts.sets.map((set, i) => (
        <div key={set.name} className={s.set} hidden={i !== chosen}>
          <div className={s.slides} tabIndex={0} role="group" aria-label={set.label}>
            {set.slides.map((slide) =>
              'film' in slide ? (
                <Film key={slide.film} film={slide} />
              ) : (
                <Image key={slide.file} src={PICTURES + slide.file} width={520} height={650} alt={slide.description} unoptimized />
              ),
            )}
          </div>
        </div>
      ))}
      <div className={s.words}>
        <Shares texts={texts} />
      </div>
    </section>
  );
};
