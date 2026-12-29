/**
 * "Back to home" on the demo page (/demo-showcase), which has its own bar and not the
 * site's menu (see src/projects/site-nav/SiteNavGate.tsx). A filled house on a flat square,
 * as high as the bar beside it.
 */
import React from 'react';
import s from './demoBar.module.css';

export const BackToHomeLink: React.FC = () => (
  <a href="/" className={s.home} aria-label="Back to home" data-back-home>
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path fillRule="evenodd" d="M9 2.3 2.6 7.6v7.1c0 .5.4.9.9.9h3.4v-4.3h4.2v4.3h3.4c.5 0 .9-.4.9-.9V7.6z" />
    </svg>
  </a>
);
