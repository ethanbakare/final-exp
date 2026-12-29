import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { WorkPage } from '../shared/WorkPage';
import { comicwox } from '../texts/comicwox';
import { Films } from './Films';
import { hand } from '../shared/hand';
import { Opening } from './Opening';
import { PICTURES } from './pictures';
import { Sets } from './Sets';
import { Shares, StagesStep, StepHead } from './Step';
import { Tools } from './Tools';
import { Versions } from './Versions';
import { Wall } from './Wall';
import s from './comicwox.module.css';

const { brief, research, concept, composition, refinement, sticker, rules, review, production, months, end } = comicwox;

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
    <main>
      {/* the row follows as far as the steps go, and stays behind with them */}
      <div>
        <StepsRow />
        <div className={s.main}>
          <Brief />
          <StagesStep id="research" number={2} texts={research} waits={1700} className={s.pictureFirst} />
          <StagesStep id="concept" number={3} texts={concept} waits={CONCEPT_WAITS} className={s.large} />
          <StagesStep id="composition" number={4} texts={composition} waits={1700} className={s.pictureFirst} />
          <Versions number={5} />

          <section className={s.part}>
            <div className={s.words}>
              <h2>{sticker.title}</h2>
              <p>{sticker.text}</p>
            </div>
            <div className={`${s.stickers} ${s.tries}`}>
              {sticker.steps.map((p) => (
                <figure key={p.file}>
                  <Image src={PICTURES + p.file} width={600} height={456} alt={p.description} unoptimized />
                  <figcaption>{p.caption}</figcaption>
                </figure>
              ))}
            </div>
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
          <Tools />
          <Films />
        </div>
      </div>

      <div className={s.main}>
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
      </div>
    </main>
    <Wall />
    <p className={s.credits}>{end.small}</p>
    <style jsx global>{`
      /* menu and row travel the same way, so nothing shows between them; the menu's shadow goes once it has left */
      .gnav { transition: translate 0.32s cubic-bezier(0.3, 0.7, 0.2, 1), opacity 0s; }
      html[data-menu='away'] .gnav { translate: 0 calc(8px - var(--site-nav-h, 8px)); opacity: 0; transition-delay: 0s, 0.32s; }
      @media (prefers-reduced-motion: reduce) { .gnav { transition: none; } }
    `}</style>
  </WorkPage>
);

/**
 * Once the row of steps sticks, the site's menu gives its place to it on the way down and comes back on the way up.
 * It stays while its phone panel is open or a key has reached it, and it is back when the steps are over.
 */
const useMenuGivesWay = (row: React.RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    const show = () => delete root.dataset.menu;
    const onScroll = () => {
      const y = window.scrollY;
      const way = y - last;
      if (Math.abs(way) < 8) return;
      last = y;
      const menu = document.querySelector('.gnav');
      const inUse = !!menu?.querySelector('[aria-expanded="true"], :focus-visible');
      const steps = row.current?.parentElement?.getBoundingClientRect();
      const start = (steps?.top ?? 0) + y;
      const over = !!steps && steps.bottom <= 0;
      if (way < 0 || y <= start || over) show();
      else if (!inUse) root.dataset.menu = 'away';
    };
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.closest('.gnav')) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('focusin', onFocus);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onFocus);
      show();
    };
  }, [row]);
};

/** The seven steps in a row that follows down the page and says where the reader is. */
const StepsRow: React.FC = () => {
  const row = useRef<HTMLElement>(null);
  const [now, setNow] = useState(-1);
  useMenuGivesWay(row);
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
    <nav ref={row} className={s.steps} aria-label={comicwox.stepsLabel}>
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
    const watch = new IntersectionObserver(
      (e) => {
        const { isIntersecting, intersectionRatio } = e[e.length - 1];
        if (intersectionRatio >= 0.35) setOpen(true);
        else if (!isIntersecting) setOpen(false);
      },
      { threshold: [0, 0.35] },
    );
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
