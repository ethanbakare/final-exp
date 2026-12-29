import React, { useState } from 'react';
import { Choices } from '../shared/Choices';
import shared from '../shared/work.module.css';
import { trace } from '../texts/trace';
import s from './trace.module.css';

const { path } = trace;
type Box = keyof typeof path.boxes;
type Way = 'good' | 'smudged' | 'sum' | 'not';

/* the boxes a receipt passes, for each button */
const WAYS: Record<Way, Box[]> = {
  good: ['taken', 'kept', 'check', 'read', 'sum', 'done'],
  smudged: ['taken', 'kept', 'check', 'read', 'dash', 'done'],
  sum: ['taken', 'kept', 'check', 'read', 'sum', 'off', 'done'],
  not: ['taken', 'kept', 'check', 'decide', 'check'],
};

type Arrow = { from: Box; to: Box; d: string; label?: { text: string; x: number; y: number } };
type Drawing = { view: string; w: number; h: number; at: Record<Box, [number, number]>; arrows: Arrow[] };

/* side by side, for wide screens */
const FLAT: Drawing = {
  view: '-2 -2 932 316',
  w: 138,
  h: 72,
  at: { taken: [0, 20], kept: [158, 20], check: [316, 20], read: [474, 20], sum: [632, 20], done: [790, 20], decide: [316, 210], dash: [474, 210], off: [632, 210] },
  arrows: [
    { from: 'taken', to: 'kept', d: 'M138,56H155' },
    { from: 'kept', to: 'check', d: 'M296,56H313' },
    { from: 'check', to: 'read', d: 'M454,56H471' },
    { from: 'read', to: 'sum', d: 'M612,56H629' },
    { from: 'sum', to: 'done', d: 'M770,56H787' },
    { from: 'check', to: 'decide', d: 'M359 92V206', label: { text: path.no, x: 341, y: 155 } },
    { from: 'decide', to: 'check', d: 'M411 210V96', label: { text: path.retake, x: 437, y: 160 } },
    { from: 'read', to: 'dash', d: 'M543 92V206' },
    { from: 'sum', to: 'off', d: 'M701 92V206' },
    { from: 'dash', to: 'done', d: 'M543 282v14q0 12 12 12H847q12 0 12-12V96' },
    { from: 'off', to: 'done', d: 'M770 246H825q10 0 10-10V96' },
  ],
};

/* from top to bottom, for narrow screens */
const TALL: Drawing = {
  view: '-2 -2 328 652',
  w: 134,
  h: 66,
  at: { taken: [0, 0], kept: [0, 100], check: [0, 200], read: [0, 340], sum: [0, 480], done: [0, 580], decide: [176, 200], dash: [176, 340], off: [176, 480] },
  arrows: [
    { from: 'taken', to: 'kept', d: 'M67 66V96' },
    { from: 'kept', to: 'check', d: 'M67 166V196' },
    { from: 'check', to: 'read', d: 'M45 266V336' },
    { from: 'read', to: 'sum', d: 'M67 406V476' },
    { from: 'sum', to: 'done', d: 'M67 546V576' },
    { from: 'check', to: 'decide', d: 'M134,233H172', label: { text: path.no, x: 155, y: 224 } },
    { from: 'decide', to: 'check', d: 'M243 266v16q0 10-10 10H101q-10 0-10-10v-14', label: { text: path.retake, x: 191, y: 310 } },
    { from: 'read', to: 'dash', d: 'M134,373H172' },
    { from: 'sum', to: 'off', d: 'M134,513H172' },
    { from: 'dash', to: 'done', d: 'M311 373h5q8 0 8 8V605q0 8-8 8H138' },
    { from: 'off', to: 'done', d: 'M243 546V591q0 8-8 8H138' },
  ],
};

const SPECIAL: Partial<Record<Box, string>> = { decide: s.warnBox, dash: s.warnBox, off: s.warnBox, done: s.goodBox };

const Draw: React.FC<{ drawing: Drawing; way: Way; className: string; head: string }> = ({ drawing, way, className, head }) => {
  const passed = WAYS[way];
  const goes = (a: Arrow) => passed.some((box, i) => box === a.from && passed[i + 1] === a.to);
  const name = `${path.list.find((l) => l.id === way)?.button}: ${passed.map((box) => path.boxes[box].join(' ')).join(path.then)}`;
  return (
    <svg className={className} viewBox={drawing.view} role="img" aria-label={name}>
      <defs>
        <marker id={head} viewBox="0 0 8 8" refX="5" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1l4 3-4 3" fill="none" stroke="var(--arrow-head)" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {drawing.arrows.map((a) => (
        <g key={`${a.from} ${a.to}`} className={`${s.arrow} ${goes(a) ? s.lit : ''}`}>
          <path d={a.d} markerEnd={`url(#${head})`} />
          {a.label && <text x={a.label.x} y={a.label.y} textAnchor="middle">{a.label.text}</text>}
        </g>
      ))}
      {(Object.keys(path.boxes) as Box[]).map((box) => {
        const [x, y] = drawing.at[box];
        return (
          <g key={box} className={`${s.box} ${SPECIAL[box] ?? ''} ${passed.includes(box) ? s.lit : ''}`}>
            <rect x={x} y={y} width={drawing.w} height={drawing.h} rx="15" />
            {path.boxes[box].map((line, i) => (
              <text key={line} x={x + drawing.w / 2} y={y + drawing.h / 2 + 5 + (i - 0.5) * 19} textAnchor="middle">{line}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/** What happens to a receipt: four buttons, the way drawn, and a sentence. */
export const ReceiptPath: React.FC = () => {
  const [way, setWay] = useState<Way>('sum');
  return (
    <div className={`${shared.panel} ${s.path}`}>
      <Choices name={path.buttonsName} options={path.list as { id: Way; button: string }[]} chosen={way} onChoose={setWay} />
      <div className={s.drawing}>
        <Draw drawing={FLAT} way={way} className={s.flat} head="arrow-flat" />
        <Draw drawing={TALL} way={way} className={s.tall} head="arrow-tall" />
      </div>
      <p className={s.words} aria-live="polite">{path.list.find((l) => l.id === way)?.words}</p>
    </div>
  );
};
