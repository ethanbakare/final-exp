import React from 'react';
import dynamic from 'next/dynamic';
import { NearScreen } from '../shared/NearScreen';
import { Heading, Opening } from '../shared/Texts';
import { WorkPage } from '../shared/WorkPage';
import shared from '../shared/work.module.css';
import { clipstream } from '../texts/clipstream';
import { mono } from '../trace/mono';
import { ChatPhone } from './ChatPhone';
import { RecordingPath } from './RecordingPath';
import { Reports } from './Reports';
import { SaveFirst } from './SaveFirst';
import s from './clipstream.module.css';

const Gallery = dynamic(() => import('./AppParts').then((m) => m.Gallery), { ssr: false });
const ProblemCard = dynamic(() => import('./AppParts').then((m) => m.ProblemCard), { ssr: false });

const { draft, save, parts, flow, wrong, again, end } = clipstream;

export const ClipstreamPage: React.FC = () => (
  <WorkPage tabTitle={clipstream.tabTitle} className={`${s.page} ${mono.variable}`}>
    <Reports />
    <main className={shared.wide}>
      <Opening texts={clipstream.opening} />

      <section>
        <Heading title={draft.title} text={draft.text} />
        <div className={`${shared.pair} ${s.chats}`}>
          <div>
            <div className={shared.panel}>
              <ChatPhone picture={draft.typed.picture} low />
            </div>
            <p className={shared.caption}>{draft.typed.caption}</p>
          </div>
          <div>
            <div className={shared.panel}>
              <ChatPhone picture={draft.spoken.picture} />
            </div>
            <p className={shared.caption}>{draft.spoken.caption}</p>
          </div>
        </div>
      </section>

      <section>
        <Heading title={save.title} text={save.text} />
        <SaveFirst />
      </section>

      <section>
        <Heading title={parts.title} text={parts.text} />
        <NearScreen once margin="600px" className={`${s.app} ${s.gallery}`}>
          <Gallery />
        </NearScreen>
      </section>

      <section>
        <Heading title={flow.title} text={flow.text} />
        <RecordingPath />
      </section>

      <section>
        <Heading title={wrong.title} text={wrong.text} />
        <div className={`${shared.pair} ${s.versions}`}>
          {wrong.pictures.map((p) => (
            <div key={p.caption}>
              <div className={shared.panel}>
                <ChatPhone picture={p.picture} whole />
              </div>
              <p className={shared.caption}>{p.caption}</p>
            </div>
          ))}
          <span className={s.thenArrow} aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
        <div className={`${shared.heading} ${s.cardsHeading}`}>
          <h3>{wrong.cardsTitle}</h3>
          <p>{wrong.cardsText}</p>
        </div>
        <div className={`${shared.panel} ${s.cardsPanel}`}>
          <div className={s.cards}>
            {wrong.cards.map((c) => (
              <div key={c.status} className={s.cardRow}>
                <div {...({ inert: '' } as Record<string, string>)}>
                  <NearScreen once margin="600px" className={`${s.app} ${s.card} ${c.status === 'no-audio-detected' ? s.silent : ''}`}>
                    <ProblemCard status={c.status} time={c.time} />
                  </NearScreen>
                </div>
                <p>
                  <b>{c.title}</b>
                  {c.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Heading title={again.title} text={again.text} />
        <div className={`${shared.pair} ${s.chats}`}>
          {again.phones.map((p) => (
            <div key={p.caption}>
              <div className={shared.panel}>
                <ChatPhone picture={p.picture} />
              </div>
              <p className={shared.caption}>{p.caption}</p>
            </div>
          ))}
        </div>
      </section>
    </main>

    <section className={`${shared.wide} ${shared.end}`}>
      <Heading title={end.title} text={end.text} />
      <div className={`${shared.endStage} ${s.endStage}`}>
        <a className={s.barLink} href={end.link.href} tabIndex={-1} aria-hidden="true">
          <RecordingBar />
        </a>
        <a className={shared.go} href={end.link.href}>{end.link.text}</a>
      </div>
    </section>
    <p className={shared.small}>{end.small}</p>
  </WorkPage>
);

/* 44 lines, the last 20 of them already filled by a voice */
const LINES = Array.from({ length: 44 }, (_, i) => (i > 23 ? Math.floor(6 + Math.abs(Math.sin(i * 1.7)) * 17) : 0));

/** Clipstream's bar while recording, drawn, as a way in. The button below it is the same link. */
const RecordingBar: React.FC = () => (
  <div className={s.bar}>
    <svg width="11" height="11" viewBox="0 0 11 11" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round">
      <path d="M1 1l9 9M10 1l-9 9" />
    </svg>
    <div className={s.lines}>
      {LINES.map((height, i) => (
        <s key={i} className={height ? s.filled : undefined} style={{ height: height || 3 }} />
      ))}
    </div>
    {end.bar.time}
    <span>{end.bar.done}</span>
  </div>
);
