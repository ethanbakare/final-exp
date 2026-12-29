import React, { useEffect, useRef } from 'react';
import { onMailClick } from '@/projects/site-nav/openMail';
import { startSureTap } from '../sureTap';
import { about } from '../texts/about';
import { workInter } from '../shared/font';
import { Picture } from './Picture';
import { Questions } from './Questions';
import s from './about.module.css';

const { opening, questions, path, habits, end } = about;

export const AboutPage: React.FC = () => {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => (page.current ? startSureTap(page.current) : undefined), []);

  return (
    <div ref={page} className={`${s.page} ${workInter.variable}`}>
      <header className={s.opening}>
        <h1>
          {opening.title} <span>{opening.titleGrey}</span>
        </h1>
        <div className={s.who}>
          <Picture picture={opening.photo} first />
          <p>
            <b>{opening.introBold}</b> {opening.intro}
          </p>
        </div>
      </header>
      <main>
        <section>
          <div className={s.heading}>
            <h2>{questions.title}</h2>
          </div>
          <Questions />
        </section>
        <section>
          <div className={s.heading}>
            <h2>{path.title}</h2>
          </div>
          <div className={s.steps}>
            {path.steps.map((step) => (
              <div key={step.when}>
                <time>{step.when}</time>
                <h3>{step.question}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className={s.heading}>
            <h2>{habits.title}</h2>
          </div>
          <div className={s.habits}>
            <div>
              <div className={`${s.panel} ${s.receipt}`}>
                <Picture picture={habits.receipt.picture} className={s.full} />
                <div className={s.note}>
                  <small>{habits.receipt.noteSmall}</small>
                  {habits.receipt.note}
                </div>
              </div>
              <h3>{habits.receipt.title}</h3>
              <p>{habits.receipt.text}</p>
            </div>
            <div>
              <div className={s.panel}>
                <Picture picture={habits.rebuild.picture} className={s.full} />
              </div>
              <h3>{habits.rebuild.title}</h3>
              <p>{habits.rebuild.text}</p>
            </div>
          </div>
        </section>
        <section className={s.end}>
          <h2>
            {end.title} <span>{end.titleGrey}</span>
          </h2>
          <a className={s.hello} href="#" onClick={onMailClick}>
            {end.button}
          </a>
        </section>
      </main>
      <style jsx global>{`
        :root { color-scheme: light dark; scroll-padding-top: 72px; }
        html, body { background: #fff; }
        @media (prefers-color-scheme: dark) { html, body { background: #0f0e0e; } }
      `}</style>
    </div>
  );
};
