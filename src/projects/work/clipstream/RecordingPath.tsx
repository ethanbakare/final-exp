import React, { useState } from 'react';
import { Choices } from '../shared/Choices';
import shared from '../shared/work.module.css';
import { clipstream } from '../texts/clipstream';
import s from './clipstream.module.css';

const { flow } = clipstream;
type Box = keyof typeof flow.boxes;
type Way = 'good' | 'off' | 'vpn' | 'mute';

/* the boxes a recording passes, for each button */
const WAYS: Record<Way, Box[]> = {
  good: ['rec', 'save', 'net', 'send', 'tidy', 'done'],
  off: ['rec', 'save', 'net', 'wait', 'net', 'send', 'tidy', 'done'],
  vpn: ['rec', 'save', 'net', 'send', 'vpn'],
  mute: ['rec', 'save', 'net', 'send', 'mute'],
};

type Arrow = { from: Box; to: Box; d: string; label?: { text: string; x: number; y: number } };
type Drawing = { view: string; w: number; h: number; at: Record<Box, [number, number]>; arrows: Arrow[] };

/* side by side, for wide screens */
const FLAT: Drawing = {
  view: '-2 -2 932 288',
  w: 138,
  h: 72,
  at: { rec: [0, 20], save: [158, 20], net: [316, 20], send: [474, 20], tidy: [632, 20], done: [790, 20], wait: [316, 210], vpn: [474, 210], mute: [632, 210] },
  arrows: [
    { from: 'rec', to: 'save', d: 'M138,56H155' },
    { from: 'save', to: 'net', d: 'M296,56H313' },
    { from: 'net', to: 'send', d: 'M454,56H471' },
    { from: 'send', to: 'tidy', d: 'M612,56H629' },
    { from: 'tidy', to: 'done', d: 'M770,56H787' },
    { from: 'net', to: 'wait', d: 'M359 92V206', label: { text: flow.no, x: 341, y: 155 } },
    { from: 'wait', to: 'net', d: 'M411 210V96', label: { text: flow.back, x: 459, y: 160 } },
    { from: 'send', to: 'vpn', d: 'M529 92V206' },
    { from: 'send', to: 'mute', d: 'M577 92v42q0 14 14 14H687q14 0 14 14V206' },
  ],
};

/* from top to bottom, for narrow screens */
const TALL: Drawing = {
  view: '-2 -2 314 652',
  w: 134,
  h: 66,
  at: { rec: [0, 0], save: [0, 100], net: [0, 200], send: [0, 340], tidy: [0, 480], done: [0, 580], wait: [176, 200], vpn: [176, 340], mute: [176, 440] },
  arrows: [
    { from: 'rec', to: 'save', d: 'M67 66V96' },
    { from: 'save', to: 'net', d: 'M67 166V196' },
    { from: 'net', to: 'send', d: 'M45 266V336' },
    { from: 'send', to: 'tidy', d: 'M67 406V476' },
    { from: 'tidy', to: 'done', d: 'M67 546V576' },
    { from: 'net', to: 'wait', d: 'M134,233H172', label: { text: flow.no, x: 155, y: 224 } },
    { from: 'wait', to: 'net', d: 'M243 266v16q0 10-10 10H101q-10 0-10-10v-14', label: { text: flow.back, x: 191, y: 310 } },
    { from: 'send', to: 'vpn', d: 'M134,373H172' },
    { from: 'send', to: 'mute', d: 'M108 406v57q0 10 10 10H172' },
  ],
};

const SPECIAL: Partial<Record<Box, string>> = { wait: s.waitBox, vpn: s.badBox, mute: s.badBox, done: s.goodBox };

const Draw: React.FC<{ drawing: Drawing; way: Way; className: string; head: string }> = ({ drawing, way, className, head }) => {
  const passed = WAYS[way];
  const goes = (a: Arrow) => passed.some((box, i) => box === a.from && passed[i + 1] === a.to);
  const name = `${flow.list.find((l) => l.id === way)?.button}: ${passed.map((box) => flow.boxes[box].join(' ')).join(flow.then)}`;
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
      {(Object.keys(flow.boxes) as Box[]).map((box) => {
        const [x, y] = drawing.at[box];
        const lines = flow.boxes[box];
        return (
          <g key={box} className={`${s.box} ${SPECIAL[box] ?? ''} ${passed.includes(box) ? s.lit : ''}`}>
            <rect x={x} y={y} width={drawing.w} height={drawing.h} rx="15" />
            {lines.map((line, i) => (
              <text key={line} x={x + drawing.w / 2} y={y + drawing.h / 2 + 5 + (i - (lines.length - 1) / 2) * 19} textAnchor="middle">{line}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/** What happens to a recording: four buttons, the way drawn, and a sentence. */
export const RecordingPath: React.FC = () => {
  const [way, setWay] = useState<Way>('off');
  return (
    <div className={`${shared.panel} ${s.flow}`}>
      <Choices name={flow.buttonsName} options={flow.list as { id: Way; button: string }[]} chosen={way} onChoose={setWay} />
      <div className={s.drawing}>
        <Draw drawing={FLAT} way={way} className={s.flat} head="arrow-flat" />
        <Draw drawing={TALL} way={way} className={s.tall} head="arrow-tall" />
      </div>
      <p className={s.words} aria-live="polite">{flow.list.find((l) => l.id === way)?.words}</p>
    </div>
  );
};
