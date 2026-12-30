import React from 'react';
import s from './work.module.css';

export type OpeningText = {
  title: string;
  lead: string;
  state: string;
  link: { text: string; href: string };
  answers: { title: string; text: string }[];
};

/** Title, lead, the link to the demo and the three short answers. */
export const Opening: React.FC<{ texts: OpeningText }> = ({ texts }) => (
  <section className={s.opening}>
    <div>
      <h1>{texts.title}</h1>
      <p className={s.lead}>{texts.lead}</p>
      <p className={s.state}>{texts.state}</p>
      <a className={s.textLink} href={texts.link.href} data-sure>{texts.link.text}</a>
    </div>
    <div className={s.answers}>
      {texts.answers.map((a) => (
        <div key={a.title}>
          <h3>{a.title}</h3>
          <p>{a.text}</p>
        </div>
      ))}
    </div>
  </section>
);

/** The colours of StageLink, all four kept to come back to. Each page sets its own tint, strong and ink (--demo-...).
 *  black: the same everywhere. tint: a very dark tone of the scene (chosen). strong: more colour. white: with dark letters. */
export type StageLinkTone = 'black' | 'tint' | 'strong' | 'white';
const TONES: Record<StageLinkTone, string> = { black: '', tint: s.toneTint, strong: s.toneStrong, white: s.toneWhite };

/** The way to the demo on the stage itself, in its lower right corner: there from the first moment. */
export const StageLink: React.FC<{ link: OpeningText['link']; tone?: StageLinkTone }> = ({ link, tone = 'tint' }) => (
  <a className={`${s.stageLink} ${TONES[tone]}`} href={link.href} data-sure>
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6.5 4.5L15.5 10L6.5 15.5V4.5Z" fill="currentColor" />
    </svg>
    {link.text}
  </a>
);

/** A heading with its paragraphs. In a row beside a panel it is not `narrow`. */
export const Heading: React.FC<{ title: string; text: string[]; narrow?: boolean }> = ({ title, text, narrow = true }) => (
  <div className={narrow ? s.heading : undefined}>
    <h2>{title}</h2>
    {text.map((t) => (
      <p key={t} className={s.text}>{t}</p>
    ))}
  </div>
);
