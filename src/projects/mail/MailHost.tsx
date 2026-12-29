import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { openMail } from '@/projects/site-nav/openMail';
import { answerMail } from './mail';
import type { MailWindow as MailWindowType } from './MailWindow';
import { OPEN_KEY } from './draft';

/** Stands in _app, so the window stays open from page to page. The window itself is loaded on the first press. */
export const MailHost: React.FC = () => {
  const [Window, setWindow] = useState<typeof MailWindowType | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const first = useRef<HTMLElement | null>(null);
  const loading = useRef(false);

  const load = useCallback(async (button: HTMLElement | null) => {
    if (loading.current) return;
    loading.current = true;
    first.current = button;
    try {
      const { MailWindow } = await import('./MailWindow');
      const place = document.createElement('div');
      place.setAttribute('data-mail', '');
      document.body.append(place);
      setHost(place);
      setWindow(() => MailWindow);
    } catch {
      loading.current = false;
      if (button) openMail();
    }
  }, []);

  useEffect(() => {
    if (!process.env.MAIL_WINDOW) return;
    answerMail(load);
    // a full load of the page (Back to home on the Demos page is one) finds the window as it was left
    try {
      if (sessionStorage.getItem(OPEN_KEY)) load(null);
    } catch {}
    return () => answerMail(null);
  }, [load]);

  return Window && host ? createPortal(<Window firstButton={first.current} />, host) : null;
};
