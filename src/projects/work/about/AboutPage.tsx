import React, { useEffect, useRef } from 'react';
import { openMail } from '@/projects/site-nav/openMail';
import { navInter } from '@/projects/site-nav/navFont';
import { startSureTap } from '../sureTap';
import { about } from '../texts/about';
import { aboutSerif } from './font';
import { PICTURES } from './pictures';
import { startStage, WORKS, WORKS_FIRST } from './stage';
import { DRAWINGS } from './Stickers';
import s from './about.module.css';

const Line: React.FC<{ d: string; size: number; width: number }> = ({ d, size, width }) => (
  <svg viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const Hello: React.FC<{ className: string; part: string }> = ({ className, part }) => (
  <button type="button" className={`${s.hello} ${className}`} data-part={part} onClick={openMail}>
    {about.hello}
  </button>
);

/** One screen: an opening of ten works, then three stickers, each with its card. stage.ts moves everything;
 *  it finds the pieces by data-part, so this is drawn once and never again. */
export const AboutPage: React.FC = () => {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!page.current) return;
    const stopStage = startStage(page.current);
    const stopTaps = startSureTap(page.current);
    return () => {
      stopStage();
      stopTaps();
    };
  }, []);

  return (
    <div ref={page} className={`${s.page} ${navInter.variable} ${aboutSerif.variable}`} data-part="page">
      <main className={s.main} data-part="main">
        <div className={s.name} data-part="name">
          <i className={s.face} data-part="face" role="img" aria-label={about.face} />
          <h1>
            <i>{about.name}</i>{' '}
            <span>
              {about.nameGrey[0]}
              <u> </u>
              {about.nameGrey[1]}
            </span>
          </h1>
        </div>
        {about.cards.map((card, k) => {
          const Drawing = DRAWINGS[k];
          return (
            <button key={card.sticker} type="button" className={s.sticker} data-part="sticker" data-k={k} aria-label={card.sticker}>
              <span className={s.turned} data-part="turned">
                <span className={s.idle} data-part="idle">
                  <Drawing />
                </span>
              </span>
              <em className={s.bubble}>
                {card.bubble}
                <Line d="M2 6h8M6.8 2.8 10 6 6.8 9.2" size={12} width={1.6} />
              </em>
            </button>
          );
        })}
        <div className={s.dots} aria-hidden="true">
          {about.cards.map((card) => (
            <i key={card.sticker} data-part="dot" />
          ))}
        </div>
        {/* pictures of one fixed size, decoded by hand in the order in which they appear */}
        {/* eslint-disable @next/next/no-img-element */}
        <div className={s.deal} aria-hidden="true">
          <div className={s.pile} data-part="pile">
            {Array.from({ length: WORKS }, (_, i) => (
              <img key={i} className={s.work} data-part="work" src={`${PICTURES}card-${i + 1}.webp`} alt="" fetchPriority={i < WORKS_FIRST ? 'high' : 'low'} />
            ))}
          </div>
          <span className={s.acrossPortrait} data-part="across">
            <span className={s.downPortrait} data-part="down">
              <i className={s.plate} data-part="plate" />
              <img className={s.portrait} data-part="portrait" src={`${PICTURES}portrait.webp`} alt="" fetchPriority="low" />
            </span>
          </span>
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </main>

      <aside className={s.card} data-part="card" role="dialog" aria-label={about.cardName}>
        <button type="button" className={s.close} data-part="close" aria-label={about.close}>
          <Line d="M2 2l12 12M14 2L2 14" size={16} width={1.8} />
        </button>
        <div className={s.pill} data-part="pill">
          <button type="button" data-part="previous" aria-label={about.previous}>
            <Line d="M15 9H3M8 4L3 9l5 5" size={18} width={1.8} />
          </button>
          <button type="button" data-part="next" aria-label={about.next}>
            <Line d="M3 9h12M10 4l5 5-5 5" size={18} width={1.8} />
          </button>
        </div>
        <div className={s.scroller} data-part="scroller">
          {about.cards.map((card) => (
            <div key={card.sticker} className={s.text} data-part="text" style={{ '--colour': card.colour } as React.CSSProperties}>
              <h2>{card.title}</h2>
              <p className={s.lead}>{card.lead}</p>
              {card.parts.map((part) => (
                <React.Fragment key={part.text}>
                  {part.label && <span className={s.label}>{part.label}</span>}
                  <p>{part.text}</p>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
        <Hello className={s.inside} part="hello-card" />
      </aside>
      <i className={s.fade} />
      <i className={s.edge} />
      <Hello className={s.outside} part="hello-phone" />

      {/* the page is one screen; the bar lies on it without its glass (its open menu on a phone keeps it), and makes room while a card is open */}
      <style jsx global>{`
        html, body { height: 100%; overflow: hidden; background: #0b0b0a; }
        @media screen and (prefers-color-scheme: light) { html, body { background: #f3eee5; } }
        .gnav { transition: opacity 0.3s 0.2s, visibility 0s 0.2s; }
        .gnav:not(:has([aria-expanded='true'])) .bar { background: none !important; border-color: transparent !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
        .gnav:not(:has([aria-expanded='true'])) .bar::before { display: none !important; }
        html[data-about-open] .gnav { opacity: 0; visibility: hidden; transition-delay: 0s, 0.3s; }
        html[data-about-open] .gnav * { pointer-events: none; }
      `}</style>
    </div>
  );
};
