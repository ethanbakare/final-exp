import React, { useEffect, useRef } from 'react';
import s from './clipstream.module.css';

/** What the script gives us: the switch of the phone's connection. */
type PhoneSwitch = { offline: () => void; online: () => void };
const phoneSwitch = () => (window as Window & { clipPhone?: PhoneSwitch }).clipPhone;

const SCRIPT = '/work/clipstream/voice-phone.js';

/* The script draws once, into the element with this name. So the element is ours, not React's: it is
   taken along when the page is left and put back when the page is opened again. */
let phone: HTMLDivElement | null = null;
let loading: Promise<void> | null = null;

const phoneElement = () => {
  if (!phone) {
    phone = document.createElement('div');
    phone.id = 'gp';
    phone.className = s.voicePhone;
  }
  return phone;
};

const load = (element: HTMLDivElement) => {
  loading ??= new Promise<void>((resolve) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    const over = () => {
      script.remove();
      // It marks the element when it draws. If the page was left before that, the next visit loads it again.
      if (!element.inert) loading = null;
      resolve();
    };
    script.onload = over;
    script.onerror = over;
    document.body.appendChild(script);
  });
  return loading;
};

/** The phone with the voice note in the chat. `offline` is the switch beside it. */
export const VoicePhone: React.FC<{ offline: boolean }> = ({ offline }) => {
  const place = useRef<HTMLDivElement>(null);
  const wanted = useRef(offline);

  useEffect(() => {
    const element = phoneElement();
    let left = false;
    let timer: number | undefined;
    place.current?.appendChild(element);
    // Switched off before the phone was there: it goes online as soon as it can.
    const ready = () => {
      const p = phoneSwitch();
      if (left || !element.inert) return;
      if (!p) timer = window.setTimeout(ready, 30);
      else if (!wanted.current) p.online();
    };
    load(element).then(ready);
    return () => {
      left = true;
      clearTimeout(timer);
      phoneSwitch()?.offline(); // back to the waiting note, in which nothing runs
      element.remove();
    };
  }, []);

  useEffect(() => {
    if (wanted.current === offline) return;
    wanted.current = offline;
    if (offline) phoneSwitch()?.offline();
    else phoneSwitch()?.online();
  }, [offline]);

  return <div ref={place} />;
};
