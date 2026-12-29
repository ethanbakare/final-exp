/**
 * The bar of the demo page, in the measures of the site's menu: 53 high with the same glass, in a
 * slot of 61, all parts 36 high. In the middle the house and beside it the bar with the demo's name,
 * its number and the two arrows. While a demo needs the microphone, the same bar asks for it, so
 * nothing changes its place. On a phone a running demo has the close button in place of the house.
 */
import React from 'react';
import { navInter } from '@/projects/site-nav/navFont';
import { BackToHomeLink } from './BackToHomeLink';
import { MicMutedIcon } from './ShowcaseNavbarMicBanner';
import s from './demoBar.module.css';

interface DemoBarProps {
  name: string;
  index: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
  /** A demo is running: on a phone the close button is there. */
  running: boolean;
  onClose: () => void;
  /** What the bar has to say about the microphone, if anything. */
  mic: 'unknown' | 'dismissed' | 'blocked' | null;
  onEnable: () => void;
  onDismiss: () => void;
  onReshow: () => void;
  onDismissBlocked: () => void;
}

const Line: React.FC<{ d: string }> = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const CROSS = 'M18 18 6 6M18 6 6 18';

/** The long line on a computer, the shorter ones where there is no room for it. */
const Title: React.FC<{ long: string; short: string; shortest?: string }> = ({ long, short, shortest = short }) => (
  <span className={s.title}>
    <span className={s.long}>{long}</span>
    <span className={s.short}>{short}</span>
    <span className={s.shortest}>{shortest}</span>
  </span>
);

export const DemoBar: React.FC<DemoBarProps> = ({ name, index, total, onNext, onPrev, running, onClose, mic, onEnable, onDismiss, onReshow, onDismissBlocked }) => (
  <div className={`${s.slot} ${navInter.variable}`} data-running={running || undefined}>
    <div className={s.glass}>
      <div className={s.row}>
        <div className={s.homeSlot}>
          <BackToHomeLink />
        </div>
        <div className={s.closeSlot}>
          <button type="button" className={s.close} aria-label="Close demo" onClick={onClose}>
            <Line d={CROSS} />
          </button>
        </div>
        <div className={s.bar} data-mic={mic ?? undefined}>
          {!mic && (
            <>
              <span className={s.name}>{name}</span>
              <span className={s.count}>
                {index + 1}/{total}
              </span>
              <div className={s.arrows}>
                <button type="button" aria-label="Next project" onClick={onNext}>
                  <Line d="M12 5V19M12 19L5 12M12 19L19 12" />
                </button>
                <button type="button" aria-label="Previous project" onClick={onPrev}>
                  <Line d="M12 19V5M12 5L5 12M12 5L19 12" />
                </button>
              </div>
            </>
          )}
          {mic === 'unknown' && (
            <>
              <Title long="Demo requires microphone access" short="Mic access needed" shortest="Mic needed" />
              <button type="button" className={`${s.button} ${s.dark}`} onClick={onEnable}>
                Enable
              </button>
              <button type="button" className={s.button} onClick={onDismiss}>
                Not now
              </button>
            </>
          )}
          {mic === 'dismissed' && (
            <button type="button" className={`${s.button} ${s.orange}`} onClick={onReshow}>
              <MicMutedIcon />
              Enable Mic
            </button>
          )}
          {mic === 'blocked' && (
            <>
              <Title long="Microphone denied. Check browser settings to enable." short="Mic access denied" />
              <button type="button" className={`${s.button} ${s.dismiss}`} aria-label="Dismiss" onClick={onDismissBlocked}>
                <Line d={CROSS} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  </div>
);
