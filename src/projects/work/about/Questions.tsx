import React, { useState } from 'react';
import Link from 'next/link';
import { about } from '../texts/about';
import { Picture } from './Picture';
import { SmallPhone } from './SmallPhone';
import s from './about.module.css';

const { list, listName, swipeName } = about.questions;
type Entry = (typeof list)[number];

/** The question with its marked word underlined. */
const Question: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split('*').map((part, i) => (i % 2 ? <u key={i}>{part}</u> : part))}</>
);

/** How each picture sits in its panel. */
const PICTURE_CLASS: Record<string, string> = { conf: s.flat, clip: s.full, voice: s.ring, ollama: s.full };
const EntryPicture: React.FC<{ entry: Entry }> = ({ entry }) =>
  entry.id === 'trace' ? <SmallPhone picture={entry.picture} /> : <Picture picture={entry.picture} className={PICTURE_CLASS[entry.id]} />;

/** Wide windows: the questions as a list, the chosen one's picture and answer beside it. */
const QuestionList: React.FC = () => {
  const [chosen, setChosen] = useState(list[0]);
  return (
    <div className={s.wide}>
      <div className={s.list} role="group" aria-label={listName}>
        {list.map((entry) => (
          <button key={entry.id} type="button" aria-pressed={entry === chosen} onClick={() => setChosen(entry)}>
            <Question text={entry.question} />
          </button>
        ))}
      </div>
      <div className={s.shown}>
        <div className={s.panel}>
          {list.map((entry) => (
            <div
              key={entry.id}
              className={`${s.layer}${entry === chosen ? ` ${s.on}` : ''}`}
              data-p={entry.id}
              aria-hidden={entry === chosen ? undefined : true}
            >
              <EntryPicture entry={entry} />
            </div>
          ))}
        </div>
        <div className={s.answer} aria-live="polite">
          <p>{chosen.answer}</p>
          <Link href={chosen.link}>{chosen.linkText}</Link>
        </div>
      </div>
    </div>
  );
};

/** Phones: the same five as cards to swipe. */
const QuestionCards: React.FC = () => (
  <div className={s.cards} tabIndex={0} role="group" aria-label={swipeName}>
    {list.map((entry) => (
      <article key={entry.id} className={s.card} data-c={entry.id}>
        <div className={s.panel}>
          <EntryPicture entry={entry} />
        </div>
        <h3>
          <Question text={entry.question} />
        </h3>
        <p>{entry.answer}</p>
        <Link href={entry.link}>{entry.linkText}</Link>
      </article>
    ))}
  </div>
);

export const Questions: React.FC = () => (
  <>
    <QuestionList />
    <QuestionCards />
  </>
);
