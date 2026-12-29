import React, { useEffect, useMemo, useRef, useState } from 'react';
import shared from '../shared/work.module.css';
import { confidence } from '../texts/confidence';
import { scored, VERY_DOUBTFUL } from './words';
import s from './confidence.module.css';

const { doubt } = confidence;
const LEAST = 50;
const MOST = 100;

/** A message in a mail window; the slider sets how much doubt gives a word its line. */
export const DoubtSlider: React.FC = () => {
  const [limit, setLimit] = useState(doubt.startsAt);
  const words = useMemo(() => scored(doubt.message), []);
  const lines = words.filter((w) => w.sure < limit).length;
  return (
    <div className={`${shared.panel} ${s.mail}`}>
      <div className={s.mailWindow}>
        <People />
        <div className={s.letter}>
          <div className={s.to}>
            {doubt.to}
            <b>{doubt.toName}</b>
          </div>
          <Message words={words} limit={limit} />
          <div className={s.sliderText}>
            <label htmlFor="doubt">
              {doubt.slider.before}
              <b>{limit}</b>
              {doubt.slider.after}
            </label>
            <output>{doubt.count.replace('{lines}', String(lines)).replace('{all}', String(words.length))}</output>
          </div>
          <span className={s.slide} style={{ '--at': (limit - LEAST) / (MOST - LEAST) } as React.CSSProperties}>
            <input type="range" id="doubt" min={LEAST} max={MOST} value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
            <span className={s.rail} aria-hidden>
              <i className={s.filled} />
              <i className={s.knob} />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

const People: React.FC = () => (
  <div className={s.people}>
    <div className={s.windowDots}>
      <i />
      <i />
      <i />
    </div>
    {doubt.people.map((p, i) => (
      <div key={p.name} className={`${s.person} ${i === 0 ? s.open : ''}`}>
        <u style={{ background: p.colour }}>{p.letter}</u>
        <div>
          <b>
            {p.name}
            <span>{p.when}</span>
          </b>
          <p>{p.line}</p>
        </div>
      </div>
    ))}
  </div>
);

/** The mouse shows a word's score while it is on the word; a finger or a key shows it and hides it again. */
const Message: React.FC<{ words: ReturnType<typeof scored>; limit: number }> = ({ words, limit }) => {
  const [open, setOpen] = useState<number | null>(null);
  const wasOpen = useRef(false);
  const text = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const down = (e: PointerEvent) => {
      const word = e.target instanceof Element ? e.target.closest('button') : null;
      if (!word || !text.current?.contains(word)) setOpen(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', down);
    window.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      window.removeEventListener('keydown', key);
    };
  }, []);

  /* a word that has lost its line forgets that it was open */
  if (open !== null && words[open].sure >= limit) setOpen(null);

  return (
    <p ref={text} className={s.message}>
      {words.map(({ word, sure }, i) => {
        const marked = sure < limit;
        const shown = marked && open === i;
        const show = () => marked && setOpen(i);
        const hide = () => setOpen((o) => (o === i ? null : o));
        return (
          <React.Fragment key={i}>
            {i > 0 && ' '}
            <button
              type="button"
              className={`${s.word} ${sure < VERY_DOUBTFUL ? s.red : s.amber} ${marked ? '' : s.plain} ${shown ? s.shown : ''}`}
              tabIndex={marked ? 0 : -1}
              aria-label={doubt.sure.replace('{word}', word).replace('{percent}', String(sure))}
              onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
              onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
              onPointerDown={(e) => {
                wasOpen.current = e.pointerType !== 'mouse' && shown;
                if (open !== i) setOpen(null);
              }}
              onClick={(e) => {
                if (!e.detail) wasOpen.current = shown;
                if (wasOpen.current) hide();
                else show();
                wasOpen.current = false;
              }}
            >
              {word}
              <i>{`${sure}%`}</i>
            </button>
          </React.Fragment>
        );
      })}
    </p>
  );
};
