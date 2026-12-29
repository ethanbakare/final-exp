import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { WorkPage } from '../shared/WorkPage';
import { comicwox } from '../texts/comicwox';
import { Film } from './Film';
import { Films } from './Films';
import { hand } from './hand';
import { Opening } from './Opening';
import { PICTURES } from './pictures';
import { Sets } from './Sets';
import { Shares, StagesStep, StepHead } from './Step';
import { Versions } from './Versions';
import { Wall } from './Wall';
import s from './comicwox.module.css';

const { brief, research, concept, composition, editor, refinement, sticker, rules, review, production, months, end } = comicwox;

const STEPS = [
  { id: 'brief', name: brief.step },
  { id: 'research', name: research.step },
  { id: 'concept', name: concept.step },
  { id: 'composition', name: composition.step },
  { id: 'refinement', name: refinement.step },
  { id: 'review', name: review.step },
  { id: 'production', name: production.step },
];
const CONCEPT_WAITS = [1700, 1300, 1100, 1000, 900, 900, 900, 2600];

export const ComicwoxPage: React.FC = () => (
  <WorkPage tabTitle={comicwox.tabTitle} className={`${s.page} ${hand.variable}`}>
    <Opening />
    <StepsRow />
    <main className={s.main}>
      <Brief />
      <StagesStep id="research" number={2} texts={research} waits={1700} className={s.pictureFirst} />
      <StagesStep id="concept" number={3} texts={concept} waits={CONCEPT_WAITS} className={s.large} />
      <StagesStep id="composition" number={4} texts={composition} waits={1700} className={s.pictureFirst} />

      <section className={s.part}>
        <div className={s.editor}>
          <Film className={s.onWide} film={{ ...editor.wide, description: editor.description }} />
          <Film className={s.onNarrow} film={{ ...editor.narrow, description: editor.description }} />
        </div>
        <p className={s.under}>{editor.text}</p>
      </section>

      <Versions number={5} />

      <section className={s.part}>
        <div className={`${s.stickers} ${s.road}`}>
          {sticker.steps.map((p) => (
            <figure key={p.file}>
              <Image src={PICTURES + p.file} width={600} height={456} alt={p.description} unoptimized />
              <figcaption>{p.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className={s.under}>{sticker.text}</p>
        <div className={`${s.words} ${s.next}`}>
          <h2>{rules.title}</h2>
          <p>{rules.text}</p>
        </div>
        <div className={`${s.stickers} ${s.rules}`}>
          {rules.list.map((r) => (
            <figure key={r.file}>
              <Image src={PICTURES + r.file} width={600} height={456} alt={r.description} unoptimized />
              <figcaption>
                <b>{r.day}</b>
                {r.rule}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <StagesStep id="review" number={6} texts={review} waits={2300} className={`${s.pictureFirst} ${s.corner}`} />
      <Sets number={7} />
      <Films />

      <section className={s.part}>
        <div className={s.words}>
          <h2>{months.title}</h2>
          <p>{months.text}</p>
        </div>
        <ol className={s.months}>
          {months.list.map((m) => (
            <li key={m.day}>
              <div>
                <b>{m.day}</b>
                <span>{m.built}</span>
              </div>
              <div className={s.posts}>
                {m.posts.map((p) => (
                  <figure key={p.file}>
                    <Image src={PICTURES + p.file} width={280} height={350} alt={p.description} unoptimized />
                    <figcaption>{p.day}</figcaption>
                  </figure>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
    <Wall />
    <p className={s.credits}>{end.small}</p>
  </WorkPage>
);

/** The seven steps in a row that follows down the page and says where the reader is. */
const StepsRow: React.FC = () => {
  const [now, setNow] = useState(-1);
  useEffect(() => {
    const parts = STEPS.map((step) => document.getElementById(step.id));
    let frame = 0;
    const mark = () => {
      frame = 0;
      let reached = -1;
      parts.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) reached = i;
      });
      setNow(reached);
    };
    const onScroll = () => {
      frame = frame || requestAnimationFrame(mark);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    mark();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <nav className={s.steps} aria-label={comicwox.stepsLabel}>
      <ol>
        {STEPS.map((step, i) => (
          <li key={step.id} className={i < now ? s.done : i === now ? s.current : undefined}>
            <a href={`#${step.id}`} aria-current={i === now ? 'step' : undefined} data-sure>{step.name}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** One line of the calendar; the points of the brief appear below it one after the other. */
const Brief: React.FC = () => {
  const card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!card.current) return;
    const watch = new IntersectionObserver((e) => {
      const { isIntersecting, intersectionRatio } = e[e.length - 1];
      if (intersectionRatio >= 0.35) setOpen(true);
      else if (!isIntersecting) setOpen(false);
    }, { threshold: [0, 0.35] });
    watch.observe(card.current);
    return () => watch.disconnect();
  }, []);
  return (
    <section id="brief" className={`${s.part} ${s.beside}`}>
      <div>
        <StepHead number={1} texts={brief} />
        <Shares texts={brief} />
      </div>
      <div ref={card} className={`${s.brief} ${open ? s.open : ''}`}>
        <p>
          <b>{brief.line.day}</b>
          {brief.line.job}
        </p>
        <dl>
          {brief.points.map((p) => (
            <div key={p.name}>
              <dt>{p.name}</dt>
              <dd>{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
