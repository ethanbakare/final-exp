/** Clipstream's own components. They only show what they are given: nothing records, sends or stores. */
import React, { useEffect, useRef, useState } from 'react';
import { ClipOffline } from '@/projects/clipperstream/components/ui/ClipOffline';
import { ClipListItem } from '@/projects/clipperstream/components/ui/cliplist';
import { ClipRecordHeader } from '@/projects/clipperstream/components/ui/cliprecordheader';
import { AudioToast, CopyToast } from '@/projects/clipperstream/components/ui/ClipToast';
import { RecordNavBarVarMorphing, type RecordNavState } from '@/projects/clipperstream/components/ui/mainvarmorph';
import { useFakeAnalyser } from '@/projects/demo-showcase/components/simulations/useFakeAnalyser';
import { clipstream } from '../texts/clipstream';
import s from './clipstream.module.css';

const { parts, wrong } = clipstream;
type CardStatus = React.ComponentProps<typeof ClipOffline>['status'];
type ListStatus = React.ComponentProps<typeof ClipListItem>['status'];

const [READY, RECORDING, SAVED, BACK_ONLINE, DONE] = [0, 1, 2, 3, 4];
/* how long each step stands, in milliseconds */
const WAIT = [2600, 4200, 3000, 2600, 3600];
const BUTTON: RecordNavState[] = ['record', 'recording', 'record', 'processing', 'complete'];

const nothing = () => {};
/* only to look at: no key and no finger reaches it */
const INERT = { inert: '' } as Record<string, string>;

/** One card of a clip that could not be sent. */
export const ProblemCard: React.FC<{ status: string; time: string }> = ({ status, time }) => (
  <ClipOffline title={wrong.clip} time={time} status={status as CardStatus} isActiveRequest={false} fullWidth />
);

/** One made-up recording, followed through every part. It goes round by itself until a step is pressed. */
export const Gallery: React.FC = () => {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [step, setStep] = useState(still ? SAVED : READY);
  const [held, setHeld] = useState(still);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLDivElement>(null);
  const analyser = useFakeAnalyser(step === RECORDING && seen);

  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (held || !seen) return;
    const timer = setTimeout(() => setStep((step + 1) % 5), WAIT[step]);
    return () => clearTimeout(timer);
  }, [step, held, seen]);

  /* the pressed step comes to the middle of its row */
  useEffect(() => {
    const row = steps.current;
    const button = row?.children[step] as HTMLElement | undefined;
    if (row && button) {
      row.scrollTo({ left: button.offsetLeft - row.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    }
  }, [step, still]);

  const { list } = parts;
  const sending = step === SAVED || step === BACK_ONLINE;
  const first = step < SAVED ? list.packing : step === DONE ? list.done : list.waiting;
  const firstStatus: ListStatus = step === SAVED ? 'pending' : step === BACK_ONLINE ? 'transcribing' : null;

  return (
    <div ref={box} className={seen ? undefined : s.paused}>
      <div ref={steps} className={s.steps} role="group" aria-label={parts.buttonsName}>
        {parts.steps.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === step}
            onClick={() => {
              setHeld(true);
              setStep(i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={s.grid} {...INERT}>
        <div className={s.wholeRow}>
          <div className={s.recordButton}>
            <RecordNavBarVarMorphing
              navState={BUTTON[step]}
              variant="morph"
              audioAnalyser={analyser}
              onRecordClick={nothing}
              onCloseClick={nothing}
              onCopyClick={nothing}
              onDoneClick={nothing}
              onStructureClick={nothing}
            />
          </div>
          <small>{parts.names.button}</small>
        </div>
        <div className={s.halfRow}>
          <div key={sending ? 'clip' : step} className={s.appears}>
            <Note step={step} />
          </div>
          <small>{parts.names.note}</small>
        </div>
        <div className={s.halfRow}>
          <div key={step < SAVED ? 'offline' : step} className={s.appears}>
            <Message step={step} />
          </div>
          <small>{parts.names.message}</small>
        </div>
        <div className={s.listBox}>
          <div className={s.list}>
            <ClipListItem id="a" {...first} status={firstStatus} isActiveRequest={step === BACK_ONLINE} fullWidth />
            {step > RECORDING && <ClipListItem id="c" {...list.packing} status={null} fullWidth />}
            <ClipListItem id="b" {...list.talk} status={null} fullWidth />
          </div>
          <small>{parts.names.list}</small>
        </div>
        <div className={s.doingBox}>
          <div key={step} className={`${s.appears} ${s.doing}`}>
            <Doing step={step} />
          </div>
          <small>{parts.doing[step]}</small>
        </div>
      </div>
    </div>
  );
};

const Note: React.FC<{ step: number }> = ({ step }) => {
  if (step === READY) {
    return (
      <div className={s.emptyNote}>
        <i>
          <Icon>
            <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />
          </Icon>
        </i>
        <span>{parts.emptyNote}</span>
      </div>
    );
  }
  if (step === RECORDING) {
    return (
      <div className={s.emptyNote}>
        <i className={s.redDot} />
        <span>{parts.recordingNote}</span>
      </div>
    );
  }
  if (step === DONE) return <p className={s.transcript}>{parts.transcript}</p>;
  return <ClipOffline title={parts.clip.title} time={parts.clip.time} status={step === SAVED ? 'waiting' : 'transcribing'} isActiveRequest={step === BACK_ONLINE} fullWidth />;
};

const Message: React.FC<{ step: number }> = ({ step }) => {
  if (step === SAVED) return <AudioToast fullWidth onClose={nothing} />;
  if (step === DONE) return <CopyToast fullWidth onClose={nothing} />;
  return (
    <div className={s.header}>
      <ClipRecordHeader forcedNetworkState={step === BACK_ONLINE ? 'online' : 'offline'} onBackClick={nothing} onNewClipClick={nothing} />
    </div>
  );
};

/** The picture in the last box. */
const Doing: React.FC<{ step: number }> = ({ step }) => {
  switch (step) {
    case READY:
      return (
        <Icon>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" />
        </Icon>
      );
    case RECORDING:
      return (
        <span className={s.voice}>
          {Array.from({ length: 11 }, (_, i) => (
            <s key={i} style={{ '--h': 10 + Math.abs(Math.sin(i * 1.3)) * 30, '--i': i } as React.CSSProperties} />
          ))}
        </span>
      );
    case SAVED:
      return (
        <Icon>
          <circle cx="12" cy="12" r="8.500" />
          <path d="M12 7v5l3.200 2" />
        </Icon>
      );
    case BACK_ONLINE:
      return (
        <span className={s.turning}>
          <Icon>
            <path d="M12 3.500a8.500 8.500 0 1 1-8.500 8.500" />
          </Icon>
        </span>
      );
    default:
      return (
        <span className={s.ready}>
          <Icon>
            <path d="M4.500 12.500l5 5 10-11" />
          </Icon>
        </span>
      );
  }
};

const Icon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
