import React, { useEffect, useState } from 'react';
import { clipstream } from '../texts/clipstream';
import { ChatPhone } from './ChatPhone';
import { StageLink } from '../shared/Texts';
import shared from '../shared/work.module.css';
import s from './clipstream.module.css';

const { top } = clipstream;
type Report = (typeof top.reports)[number];

/** The stage: a phone that lost a message, and people's reports landing on it one after the other. */
export const Reports: React.FC = () => (
  <>
    <div className={`${shared.stage} ${s.stage}`} data-top>
      <ChatPhone picture={top.picture} className={s.hero} first />
      {top.reports.map((r, i) => (
        <Sticker key={r.href} report={r} index={i} />
      ))}
      <StageLink link={clipstream.opening.link} />
    </div>
    <p className={`${shared.caption} ${s.source}`}>{top.caption}</p>
  </>
);

const Sticker: React.FC<{ report: Report; index: number }> = ({ report, index }) => {
  /* it takes a press only once it lies still */
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setLanded(true), still ? 0 : 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <a
      className={`${s.sticker} ${s[`sticker${index}`]} ${landed ? s.landed : ''}`}
      style={{ '--i': index } as React.CSSProperties}
      href={report.href}
      target="_blank"
      rel="noopener noreferrer"
      onAnimationEnd={() => setLanded(true)}
    >
      <i style={{ background: report.colour }}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="15.500" r="6.500" />
          <path d="M7 36c1.500-8 7-11.500 13-11.500S31.500 28 33 36z" />
        </svg>
      </i>
      <div className={s.said}>
        <div className={s.sender}>
          <b>{report.who}</b>
          {(report.likes || report.replies) && (
            <em>
              {report.likes && (
                <u>
                  <Mark d="M8.500 14.500C4 11.500 1.300 8.800 1.300 5.600A3.900 3.900 0 0 1 8.500 3.500a3.900 3.900 0 0 1 7.200 2.100c0 3.200-2.700 5.900-7.200 8.900z" />
                  {report.likes}
                </u>
              )}
              {report.replies && (
                <u>
                  <Mark d="M8.500 1.300c4.200 0 7.200 2.600 7.200 6s-3 6-7.200 6c-.8 0-1.600-.1-2.300-.3L2.600 14.700l.6-3.200C2 10.400 1.300 9 1.300 7.300c0-3.400 3-6 7.200-6z" />
                  {report.replies}
                </u>
              )}
            </em>
          )}
        </div>
        <span>{report.words}</span>
      </div>
    </a>
  );
};

const Mark: React.FC<{ d: string }> = ({ d }) => (
  <svg viewBox="0 0 17 16" fill="none" stroke="currentColor" strokeWidth="1.400" aria-hidden="true" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
