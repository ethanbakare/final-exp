import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import type { SimWord } from '@/projects/demo-showcase/components/simulations/AIConfidenceSim';
import { NearScreen } from '../shared/NearScreen';
import { StageLink } from '../shared/Texts';
import shared from '../shared/work.module.css';
import { confidence } from '../texts/confidence';
import { scored, VERY_DOUBTFUL } from './words';
import s from './confidence.module.css';

const AIConfidenceSim = dynamic(
  () => import('@/projects/demo-showcase/components/simulations/AIConfidenceSim').then((m) => m.AIConfidenceSim),
  { ssr: false },
);

const KEPT: SimWord[] = scored(confidence.first.keptSentence).map(({ word, sure }) => ({
  word,
  confidence: sure / 100,
  category: sure < VERY_DOUBTFUL ? 'low' : sure < 90 ? 'medium' : 'high',
}));
/* Nobody can point at a badge here, so the line that asks for it stays empty but keeps its height. */
const NO_HINT = '\u00a0';
/* only to look at: no key and no finger reaches the buttons in it */
const INERT = { inert: '' } as Record<string, string>;

const wantsNoMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The stage: the real demo plays by itself. For people who want no motion a result stands still. */
export const LiveCard: React.FC = () => (
  <div className={`${shared.stage} ${s.stage}`} data-top>
    <div className={s.live} {...INERT}>
      <NearScreen className={s.room}>
        <Playing />
      </NearScreen>
    </div>
    <StageLink link={confidence.opening.link} />
  </div>
);

const Playing: React.FC = () => {
  const [round, setRound] = useState(0);
  return wantsNoMotion() ? <Kept /> : <AIConfidenceSim key={round} hint={NO_HINT} onLoopRestart={() => setRound((n) => n + 1)} />;
};

const Kept: React.FC = () => <AIConfidenceSim still words={KEPT} hint={NO_HINT} />;

/** The result of the demo, standing still. */
export const KeptDesign: React.FC = () => (
  <div className={s.kept} {...INERT}>
    <div className={s.room}>
      <Kept />
    </div>
  </div>
);
