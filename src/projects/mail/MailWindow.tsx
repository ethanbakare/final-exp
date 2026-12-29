import React, { useEffect, useRef } from 'react';
import { mailInter } from './font';
import { answerMail } from './mail';
import { startMail } from './window';
import { LONGEST, LONGEST_SUBJECT, MAIL_WORDS as words } from './words';
import s from './mail.module.css';

/** Edges and corners that can be pulled, by compass. */
const EDGES = ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'];

/** The email window. window.ts moves everything and finds the pieces by data-part, so this is drawn once and never again. */
export const MailWindow: React.FC<{ firstButton: HTMLElement | null }> = ({ firstButton }) => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const mail = startMail(root.current, firstButton);
    answerMail(mail.press);
    return mail.stop;
  }, [firstButton]);

  return (
    <>
    <div className={s.underKeys} data-part="under-keys" aria-hidden="true" hidden>
      <i />
    </div>
    <div ref={root} className={`${s.root} ${mailInter.variable}`}>
      <div className={s.veil} data-part="veil" />
      <form className={s.box} data-part="box" data-closed="" role="dialog" tabIndex={-1} aria-label={words.hint} noValidate>
        {EDGES.map((edge) => (
          <i key={edge} className={s.pull} data-pull={edge} />
        ))}
        <span className={s.handle} aria-hidden="true" />
        <div className={s.top}>
          <div className={s.tagPlace}>
            <span className={s.tag}>{words.tag}</span>
          </div>
          <div className={s.envelope} aria-hidden="true">
            <div className={s.fly} data-part="fly">
              <div className={s.cell} data-part="cell">
                <i className={s.body} />
                <i className={s.flap} data-part="flap-behind">
                  <b />
                </i>
                <div className={s.pocket} data-part="pocket">
                  <b className={s.paper} data-part="paper" />
                </div>
                <i className={`${s.body} ${s.front}`} />
                <i className={s.flap} data-part="flap-before">
                  <b />
                </i>
              </div>
              <i className={s.rest} data-part="rest" />
            </div>
          </div>
        </div>
        <div className={s.place}>
          <div className={s.slot} data-part="slot" />
          <div className={s.sheet} data-part="sheet">
            <div className={s.head} data-part="head">
              <h2>{words.head}</h2>
              <span className={s.tools}>
                <button className={s.size} type="button" data-part="size" aria-label={words.bigger}>
                  <svg className={s.out} viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M8.500 1.500h4v4M12.500 1.500 8 6M5.500 12.500h-4v-4M1.500 12.500 6 8" />
                  </svg>
                  <svg className={s.in} viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M12 6H8V2M8 6l4.500-4.500M2 8h4v4M6 8l-4.500 4.500" />
                  </svg>
                </button>
                <button type="button" data-part="close" aria-label={words.close}>
                  <svg viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M2.500 2.500l9 9M11.500 2.500l-9 9" />
                  </svg>
                </button>
              </span>
            </div>
            <label className={s.row}>
              <span>{words.from}</span>
              <input type="email" name="from" autoComplete="email" maxLength={254} placeholder={words.fromHint} aria-label={words.fromName} />
            </label>
            <label className={s.row}>
              <span>{words.subject}</span>
              <input name="subject" maxLength={LONGEST_SUBJECT} aria-label={words.subjectName} />
            </label>
            <div className={s.message} data-part="message">
              <textarea name="text" placeholder={words.hint} aria-label={words.textName} maxLength={LONGEST} />
              <span className={s.ghost} data-part="ghost" aria-hidden="true" />
              <div className={s.mirror} data-part="mirror" aria-hidden="true" />
            </div>
          </div>
        </div>
        {/* no person sees or reaches this field; a robot fills it in */}
        <input className={s.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className={s.under} role="status">
          <span data-part="note" />
          <button type="button" data-part="other-way" hidden>
            {words.otherWay}
          </button>
        </div>
        <button className={s.send} type="submit" data-part="send">
          {words.send}
        </button>
      </form>
    </div>
    </>
  );
};
