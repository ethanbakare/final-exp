import React from 'react';
import Image from 'next/image';
import { comicwox, type Picture } from '../texts/comicwox';
import { PICTURES } from './pictures';
import { useStages } from './useStages';
import s from './comicwox.module.css';

type StepText = { step: string; title: string; text: string; built: string; able: string };

/** Number, name, heading and text of a step; number and name are written as in the row of steps. */
export const StepHead: React.FC<{ number: number; texts: StepText }> = ({ number, texts }) => (
  <>
    <p className={s.kicker}>
      <span>{number}</span>
      {texts.step}
    </p>
    <h2>{texts.title}</h2>
    <p>{texts.text}</p>
  </>
);

/** What was built for a step, and what the system can do since then. */
export const Shares: React.FC<{ texts: StepText }> = ({ texts }) => (
  <>
    <p className={s.share}>
      <span>{comicwox.built}</span>
      {texts.built}
    </p>
    <p className={`${s.share} ${s.able}`}>
      <span>{comicwox.able}</span>
      {texts.able}
    </p>
  </>
);

type StagesText = StepText & {
  stagesLabel: string;
  stages: { name: string; picture: number }[];
  pictures: Picture[];
  lines?: string[];
};

/** A step whose pictures follow each other; the buttons go to one of them. */
export const StagesStep: React.FC<{ id: string; number: number; texts: StagesText; waits: number | readonly number[]; className?: string }> = ({
  id,
  number,
  texts,
  waits,
  className = '',
}) => {
  const { frame, now, choose } = useStages(texts.pictures.length, waits);
  return (
    <section id={id} className={`${s.part} ${s.beside} ${className}`}>
      <div>
        <StepHead number={number} texts={texts} />
        {texts.lines && (
          <div className={s.lines}>
            {texts.lines.map((line, i) => (
              <p key={line} className={i === now ? s.on : undefined} aria-hidden={i !== now}>{line}</p>
            ))}
          </div>
        )}
        <div className={`${s.buttons} ${texts.stages.length === 3 ? s.three : ''}`} role="group" aria-label={texts.stagesLabel}>
          {texts.stages.map((stage, i) => {
            const next = texts.stages[i + 1];
            return (
              <button key={stage.name} type="button" aria-pressed={stage.picture <= now && !(next && next.picture <= now)} onClick={() => choose(stage.picture)}>
                {stage.name}
              </button>
            );
          })}
        </div>
        <Shares texts={texts} />
      </div>
      <div ref={frame} className={s.frame}>
        {texts.pictures.map((p, i) => (
          <Image key={p.file} className={i <= now ? s.on : undefined} src={PICTURES + p.file} width={1080} height={1350} alt={p.description} aria-hidden={i !== now} unoptimized />
        ))}
      </div>
    </section>
  );
};
