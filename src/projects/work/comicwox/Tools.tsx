import React, { useRef, useState } from 'react';
import { comicwox } from '../texts/comicwox';
import { Film } from './Film';
import s from './comicwox.module.css';

const { tools } = comicwox;

/** The tools behind the work, one film at a time. A chosen film starts at its beginning. */
export const Tools: React.FC = () => {
  const [chosen, setChosen] = useState(0);
  const parts = useRef<(HTMLDivElement | null)[]>([]);
  const choose = (i: number) => {
    setChosen(i);
    parts.current[i]?.querySelectorAll('video').forEach((film) => {
      film.currentTime = 0;
    });
  };
  return (
    <section id="tools" className={`${s.part} ${s.tools}`}>
      <div className={s.words}>
        <h2>{tools.title}</h2>
      </div>
      <div className={`${s.buttons} ${s.three}`} role="group" aria-label={tools.label}>
        {tools.list.map((tool, i) => (
          <button key={tool.name} type="button" aria-pressed={i === chosen} onClick={() => choose(i)}>{tool.name}</button>
        ))}
      </div>
      {tools.list.map((tool, i) => (
        <div key={tool.name} ref={(el) => { parts.current[i] = el; }} hidden={i !== chosen}>
          <div className={s.editor}>
            <Film className={s.onWide} film={{ ...tool.wide, description: tool.description }} />
            <Film className={s.onNarrow} film={{ ...tool.narrow, description: tool.description }} />
          </div>
          <p className={s.under}>{tool.text}</p>
        </div>
      ))}
    </section>
  );
};
