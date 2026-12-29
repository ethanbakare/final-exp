import React from 'react';
import Link from 'next/link';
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
      <Link className={s.textLink} href={texts.link.href} data-sure>{texts.link.text}</Link>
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

/** A heading with its paragraphs. In a row beside a panel it is not `narrow`. */
export const Heading: React.FC<{ title: string; text: string[]; narrow?: boolean }> = ({ title, text, narrow = true }) => (
  <div className={narrow ? s.heading : undefined}>
    <h2>{title}</h2>
    {text.map((t) => (
      <p key={t} className={s.text}>{t}</p>
    ))}
  </div>
);
