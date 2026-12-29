import React, { useEffect, useRef } from 'react';
import Head from 'next/head';
import { startSureTap } from '../sureTap';
import { workInter } from './font';
import s from './work.module.css';

/** The frame of a case study: tab title, colours, letters, room for the bar. */
export const WorkPage: React.FC<{ tabTitle: string; className?: string; children: React.ReactNode }> = ({ tabTitle, className = '', children }) => {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => (page.current ? startSureTap(page.current) : undefined), []);

  return (
    <>
      <Head>
        <title>{tabTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div ref={page} className={`${s.page} ${workInter.variable} ${className}`}>
        {children}
      </div>
      <Behind />
    </>
  );
};

/** What shows when the page is pulled past its end, and the room the bar needs when the keyboard moves up. Gone when the page is left. */
const Behind: React.FC = () => (
  <style jsx global>{`
    html { color-scheme: light dark; scroll-padding-top: 72px; }
    body { background: #fff; }
    @media screen and (prefers-color-scheme: dark) { body { background: #0f0e0e; } }
  `}</style>
);
