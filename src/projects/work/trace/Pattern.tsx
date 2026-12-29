import React, { useEffect, useRef, useState } from 'react';
import s from './trace.module.css';

/* How loud ten to sixteen moments of a spoken word are, 24 words. */
const SAID = [
  [0.9, 1, 0.35, 0.24, 0.59, 0.83, 0.9, 0.62, 0.11, 0.25],
  [1, 0.86, 0.34, 0.17, 0.44, 0.8, 0.18, 0.48, 0.3, 0.07],
  [0.75, 0.66, 0.87, 1, 0.82, 0.58, 0.53, 0.37, 0.27],
  [0.14, 0.21, 0.82, 0.76, 0.23, 0.16, 0.74, 1, 0.65, 0.32, 0.19],
  [0.24, 1, 0.54, 0.15, 0.02, 0.37, 0.58, 0.42, 0.3, 0.32, 0.06],
  [0.31, 1, 0.98, 0.48, 0.29, 0.7, 0.81, 0.75, 0.37, 0.29, 0.68, 0.62, 0.47, 0.53, 0.35, 0.19],
  [0.92, 1, 0.6, 0.16, 0.07, 0.78, 0.79, 0.56, 0.24, 0.5, 0.84, 0.89, 0.63, 0.49, 0.14],
  [0.65, 1, 0.76, 0.65, 0.56, 0.32, 0.15],
  [0.7, 1, 0.54, 0.62, 0.76, 0.59, 0.16, 0.48, 0.91, 0.94, 0.54, 0.56, 0.56, 0.23],
  [0.87, 1, 0.72, 0.24, 0.32, 0.39, 0.2],
  [0.59, 1, 0.99, 0.57, 0.39, 0.58, 0.78, 0.26, 0.37, 0.59, 0.72, 0.67, 0.51, 0.25],
  [1, 0.75, 0.21, 0.38, 0.46, 0.74, 0.61, 0.52, 0.33, 0.16],
  [0.58, 1, 0.83, 0.43, 0.27, 0.33, 0.16],
  [0.86, 1, 0.89, 0.81, 0.64, 0.36, 0.26, 0.3, 0.69, 0.8, 0.46, 0.39, 0.33],
  [0.3, 1, 0.98, 0.31, 0.28, 0.82, 0.88, 0.12, 0.11],
  [0.38, 0.44, 0.13, 1, 0.75, 0.43, 0.16, 0.38, 0.31],
  [0.64, 1, 0.7, 0.16, 0.27, 0.76, 0.55, 0.47, 0.43, 0.08],
  [0.6, 1, 0.33, 0.38, 0.65, 0.59, 0.32],
  [0.53, 1, 0.7, 0.59, 0.88, 0.63, 0.11, 0.81, 0.91, 0.71, 0.56, 0.46, 0.32, 0.15],
  [0.29, 1, 0.49, 0.23, 0.15, 0.49, 0.46],
  [0.36, 0.42, 1, 0.82, 0.81, 0.86, 0.28, 0.68, 0.32, 0.45, 0.49, 0.2, 0.38, 0.28],
  [1, 0.8, 0.09, 0.49, 0.94, 0.81, 0.58, 0.36, 0.22],
  [0.57, 0.93, 1, 0.42, 0.2, 0.53, 0.97, 0.71, 0.43, 0.23, 0.28, 0.27],
  [0.29, 0.95, 0.73, 0.75, 1, 0.84, 0.66, 0.23, 0.32, 0.28],
];

/* Things you can buy, drawn round 0,0. */
const BOUGHT = [
  <React.Fragment key="bag"><path d="M-12-6h24l2.500 21a2 2 0 0 1-2 2.200h-25a2 2 0 0 1-2-2.200z"/><path className={s.line} d="M-5.500-4v-6a5.500 5.500 0 0 1 11 0v6"/></React.Fragment>,
  <React.Fragment key="biscuit"><circle r="16"/><g className={s.hole}><circle cx="-5" cy="-6" r="2.400"/><circle cx="6" cy="-4" r="2.400"/><circle cx="-6" cy="6" r="2.400"/><circle cx="5" cy="7" r="2.400"/></g></React.Fragment>,
  <React.Fragment key="sweet"><circle r="9.500"/><path d="M-8 0l-11-8v16zM8 0l11-8v16z" strokeLinejoin="round"/></React.Fragment>,
  <React.Fragment key="cup"><path d="M-15-12h22v18a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7z"/><path className={s.line} d="M7-7h3.500a5.500 5.500 0 0 1 0 11H7"/></React.Fragment>,
  <React.Fragment key="apple"><path d="M0-7c4-4 14-3 14 7 0 9-7 16-10 16-2 0-2-1-4-1s-2 1-4 1c-3 0-10-7-10-16 0-10 10-11 14-7z"/><path d="M1-10c0-5 3-7 7-7 0 5-3 7-7 7z"/></React.Fragment>,
  <React.Fragment key="ice cream"><path d="M-11-2a11 11 0 1 1 22 0z"/><path d="M-9.500 2h19L0 18z" strokeLinejoin="round"/></React.Fragment>,
  <React.Fragment key="milk"><path d="M-7-17h14v5l5 8v20a2 2 0 0 1-2 2h-20a2 2 0 0 1-2-2v-20l5-8z"/><path className={s.cut} d="M-12-3h24"/></React.Fragment>,
  <React.Fragment key="bottle"><path d="M-3.500-18h7v8c0 3 5 4 5 10v15a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-15c0-6 5-7 5-10z"/><path className={s.cut} d="M-8.500 5h17"/></React.Fragment>,
  <React.Fragment key="fish"><path d="M-17 0c5-9 17-11 25-2l9-7v18l-9-7c-8 9-20 7-25-2z"/><circle className={s.hole} cx="-9" cy="-2" r="1.800"/></React.Fragment>,
  <React.Fragment key="receipt"><path d="M-11-17h22v33l-3.700-3-3.650 3-3.650-3-3.650 3-3.650-3-3.700 3z"/><path className={s.cut} d="M-6-9h12M-6-3h12M-6 3h6"/></React.Fragment>,
  <React.Fragment key="bread"><path d="M-10 15v-14c-9-3-6-16 3-16h14c9 0 12 13 3 16v14a2 2 0 0 1-2 2h-16a2 2 0 0 1-2-2z"/></React.Fragment>,
];

type Size = { W: number; H: number; hole: { l: number; r: number; t: number; b: number } };

/** The stage's background: small still squares, in one the sound of a word, in the next a thing
 *  you can buy. The squares behind `card` stay empty. */
export const Pattern: React.FC<{ card: React.RefObject<HTMLElement | null> }> = ({ card }) => {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size | null>(null);

  useEffect(() => {
    const el = svg.current;
    const over = card.current;
    if (!el || !over) return;
    const measure = () => {
      const a = el.getBoundingClientRect();
      const k = over.getBoundingClientRect();
      setSize({ W: a.width, H: a.height, hole: { l: k.left - a.left, r: k.right - a.left, t: k.top - a.top, b: k.bottom - a.top } });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    watch.observe(over);
    return () => watch.disconnect();
  }, [card]);

  return (
    <svg ref={svg} className={s.pattern} aria-hidden="true">
      {size && <Squares {...size} />}
    </svg>
  );
};

const Squares: React.FC<Size> = ({ W, H, hole }) => {
  const small = W < 700;
  const cols = small ? 4 : W > 1700 ? 8 : 6;
  const rows = 2 * Math.max(1, Math.round((H / (small ? 92 : 156) - 1) / 2)) + 1;
  const w = W / cols;
  const h = H / rows;
  const scale = small ? 0.8 : 1;
  const reach = 34 * scale;
  const things: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = (x + 0.5) * w;
      const cy = (y + 0.5) * h;
      if (cx + reach > hole.l - 6 && cx - reach < hole.r + 6 && cy + reach * 0.7 > hole.t - 6 && cy - reach * 0.7 < hole.b + 6) continue;
      const word = SAID[(y * 7 + x * 5) % SAID.length];
      const bars = word
        .map((loud, i) => {
          const half = Math.max(0.6, loud * 17);
          return `M${((i - (word.length - 1) / 2) * 5.6).toFixed(1)} ${(-half).toFixed(1)}v${(2 * half).toFixed(1)}`;
        })
        .join('');
      things.push(
        <g key={`${x} ${y}`} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${scale})`}>
          {(x + y) % 2 ? <g className={s.thing}>{BOUGHT[(x * 3 + y * 4) % BOUGHT.length]}</g> : <path className={s.voice} d={bars} />}
        </g>
      );
    }
  }
  return (
    <>
      {Array.from({ length: cols - 1 }, (_, i) => <path key={`c${i}`} className={s.grid} d={`M${(i + 1) * w} 0v${H}`} />)}
      {Array.from({ length: rows - 1 }, (_, i) => <path key={`r${i}`} className={s.grid} d={`M0 ${(i + 1) * h}h${W}`} />)}
      {things}
    </>
  );
};
