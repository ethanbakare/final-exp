import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import { NearScreen } from '../shared/NearScreen';
import { StageLink } from '../shared/Texts';
import shared from '../shared/work.module.css';
import { trace } from '../texts/trace';
import { Pattern } from './Pattern';
import s from './trace.module.css';

const TraceSim = dynamic(() => import('@/projects/demo-showcase/components/simulations/TraceSim').then((m) => m.TraceSim), { ssr: false });

const wantsNoMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The stage: the real demo plays by itself. For people who want no motion its result stands still. */
export const LiveCard: React.FC = () => {
  const card = useRef<HTMLDivElement>(null);
  return (
    <div className={`${shared.stage} ${s.stage}`} data-top>
      <Pattern card={card} />
      {/* only to look at: no key and no finger reaches the buttons in it */}
      <div className={s.live} role="img" aria-label={trace.demoDescription} {...({ inert: '' } as Record<string, string>)}>
        <div ref={card} className={s.room}>
          <NearScreen className="">
            <Demo />
          </NearScreen>
        </div>
      </div>
      <StageLink link={trace.opening.link} />
    </div>
  );
};

const Demo: React.FC = () => <TraceSim still={wantsNoMotion()} />;
