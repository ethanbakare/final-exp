import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { StatusIcons } from '../shared/Phone';
import shared from '../shared/work.module.css';
import { confidence } from '../texts/confidence';
import { loadChatPhone, type ChatPhoneKind } from './chatPhone';
import { PICTURES } from './words';
import s from './confidence.module.css';

type TwoPictures = { light: string; dark: string; width: number; height: number; description: string };

/** One picture for the light setting and one for the dark. */
const Screen: React.FC<{ picture: TwoPictures }> = ({ picture: { light, dark, width, height, description } }) => (
  <>
    <Image className={s.byDay} src={PICTURES + light} width={width} height={height} alt={description} unoptimized />
    <Image className={s.byNight} src={PICTURES + dark} width={width} height={height} alt={description} unoptimized />
  </>
);

const Status: React.FC = () => (
  <div className={shared.status} aria-hidden="true">
    <span>{confidence.phoneClock}</span>
    <StatusIcons />
  </div>
);

/** The lower end runs out of the panel. */
export const SentPhone: React.FC = () => (
  <div className={`${shared.phone} ${shared.cut}`}>
    <div className={`${shared.screen} ${s.sentScreen}`}>
      <Status />
      <Screen picture={confidence.wrong.picture} />
    </div>
  </div>
);

/** The upper end runs out of the panel. */
export const TypedPhone: React.FC = () => (
  <div className={`${shared.phone} ${s.low}`}>
    <div className={shared.screen}>
      <Screen picture={confidence.mark.typed.picture} />
    </div>
  </div>
);

/** A message is dictated, over and over. */
export const SpokenPhone: React.FC = () => (
  <div className={`${shared.phone} ${s.low}`}>
    <div className={`${shared.screen} ${s.chatScreen}`}>
      <Chat kind="loop" role="img" aria-label={confidence.mark.spoken.description} />
    </div>
  </div>
);

/** The phone to try: doubtful words can be tapped, the message can be sent. */
export const TryPhone: React.FC = () => (
  <div className={`${shared.phone} ${s.whole}`}>
    <div className={`${shared.screen} ${s.chatScreen}`}>
      <Status />
      <Chat kind="try" />
    </div>
  </div>
);

/** An empty box in which the chat is started once it comes near the screen. The one to try is also
 *  started when anything on the page gets the focus, or the keyboard would walk past an empty box. */
const Chat: React.FC<{ kind: ChatPhoneKind } & React.HTMLAttributes<HTMLDivElement>> = ({ kind, ...rest }) => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const begin = () => {
      quiet();
      loadChatPhone().then(
        (start) => {
          if (!gone) stop = start(el, kind);
        },
        (error) => console.warn(error),
      );
    };
    const watch = new IntersectionObserver((seen) => seen.some((e) => e.isIntersecting) && begin(), { rootMargin: '1200px' });
    const quiet = () => {
      watch.disconnect();
      document.removeEventListener('focusin', begin);
    };
    watch.observe(el);
    if (kind === 'try') document.addEventListener('focusin', begin);
    return () => {
      gone = true;
      quiet();
      stop?.();
    };
  }, [kind]);
  return <div ref={box} className={`${s.chat} ${kind === 'try' ? s.chatTry : ''}`} {...rest} />;
};
