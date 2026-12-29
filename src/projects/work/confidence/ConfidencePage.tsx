import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heading, Opening } from '../shared/Texts';
import { WorkPage } from '../shared/WorkPage';
import shared from '../shared/work.module.css';
import { confidence } from '../texts/confidence';
import { KeptDesign, LiveCard } from './Demo';
import { DoubtSlider } from './DoubtSlider';
import { SentPhone, SpokenPhone, TryPhone, TypedPhone } from './Phones';
import { PICTURES, scored, VERY_DOUBTFUL } from './words';
import s from './confidence.module.css';

const { wrong, knew, first, mark, choose, doubt, end } = confidence;

export const ConfidencePage: React.FC = () => (
  <WorkPage tabTitle={confidence.tabTitle} className={s.page}>
    <LiveCard />
    <main className={shared.wide}>
      <Opening texts={confidence.opening} />

      <section className={`${shared.row} ${s.wrongRow}`}>
        <Heading title={wrong.title} text={wrong.text} narrow={false} />
        <div className={shared.panel}>
          <SentPhone />
          <div className={shared.note}>
            <small>{wrong.noteSmall}</small>
            {wrong.note.before}
            <b className={s.saidWord}>{wrong.note.word}</b>
            {wrong.note.after}
          </div>
        </div>
      </section>

      <section className={`${shared.row} ${shared.textFirst}`}>
        <div className={shared.panel}>
          <Scores />
        </div>
        <Heading title={knew.title} text={knew.text} narrow={false} />
      </section>

      <section>
        <Heading title={first.title} text={first.text} />
        <div className={`${shared.pair} ${s.designs}`}>
          <div>
            <div className={shared.panel}>
              <Image
                src={PICTURES + first.picture.file}
                width={first.picture.width}
                height={first.picture.height}
                alt={first.picture.description}
                unoptimized
              />
            </div>
            <p className={shared.caption}>{first.caption}</p>
          </div>
          <div>
            <div className={`${shared.panel} ${s.keptPanel}`}>
              <KeptDesign />
            </div>
            <p className={shared.caption}>{first.keptCaption}</p>
          </div>
        </div>
      </section>

      <section>
        <Heading title={mark.title} text={mark.text} />
        <div className={`${shared.pair} ${s.marks}`}>
          <div>
            <div className={shared.panel}>
              <TypedPhone />
            </div>
            <p className={shared.caption}>{mark.typed.caption}</p>
          </div>
          <div>
            <div className={shared.panel}>
              <SpokenPhone />
            </div>
            <p className={shared.caption}>{mark.spoken.caption}</p>
          </div>
        </div>
      </section>

      <section className={shared.row}>
        <div>
          <Heading title={choose.title} text={choose.text} narrow={false} />
          <p className={`${shared.text} ${s.hint}`}>
            {choose.hint}
            {/* the chat phone finds this button by its id, and shows it once something was changed */}
            <button id="again" className={s.again} type="button" style={{ visibility: 'hidden' }}>
              {choose.again}
            </button>
          </p>
        </div>
        <div className={`${shared.panel} ${s.tryPanel}`}>
          <TryPhone />
        </div>
      </section>

      <section>
        <Heading title={doubt.title} text={doubt.text} />
        <DoubtSlider />
      </section>
    </main>

    <section className={`${shared.wide} ${shared.end}`}>
      <Heading title={end.title} text={end.text} />
      <div className={`${shared.endStage} ${s.endStage}`}>
        <EndCard />
        <Link className={shared.go} href={end.link.href}>{end.link.text}</Link>
      </div>
    </section>
    <p className={shared.small}>{end.small}</p>
  </WorkPage>
);

/** How sure the machine was of each word. */
const Scores: React.FC = () => (
  <div className={s.scores}>
    {scored(knew.scores).map(({ word, sure }) => (
      <div key={word} className={sure < VERY_DOUBTFUL ? s.doubted : undefined} style={{ '--sure': `${sure}%` } as React.CSSProperties}>
        {word}
        <u />
        <span>{`${sure}%`}</span>
      </div>
    ))}
  </div>
);

/** The demo's card once more, drawn, as a way in. The button below it is the same link. */
const EndCard: React.FC = () => (
  <Link className={s.cardLink} href={end.link.href} tabIndex={-1} aria-hidden="true">
    <div className={s.card}>
      <p>{end.card}</p>
      <span className={s.microphone}>
        <svg width="16" height="20" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="5" y="1" width="6" height="11" rx="3" fill="currentColor" />
          <path d="M1.500 9.500a6.500 6.500 0 0 0 13 0M8 16v3" />
        </svg>
      </span>
    </div>
  </Link>
);
