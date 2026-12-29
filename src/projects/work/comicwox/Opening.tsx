import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { comicwox } from '../texts/comicwox';
import { PICTURES } from './pictures';
import s from './comicwox.module.css';

const { opening } = comicwox;

type Name = keyof typeof opening.places;
/** Where a piece lies at the start: middle as a share of the stage, width in px, turned by degrees. */
type Start = { x: number; y: number; width: number; turn: number };
type Piece = {
  name: Name;
  file: string;
  size: [number, number];
  /** its middle and width on the finished poster, in poster widths, counted from the poster's middle */
  end: { x: number; y: number; width: number };
  wide: Start;
  narrow: Start;
  order: number;
};

const PIECES: Piece[] = [
  { name: 'card', file: 'tv.webp', size: [1086, 766], order: 2,
    end: { x: 0, y: -0.0435, width: 1.0056 },
    wide: { x: 0.83, y: 0.3, width: 236, turn: 6 },
    narrow: { x: 0.79, y: 0.285, width: 98, turn: 5 } },
  { name: 'title', file: 'title.webp', size: [1180, 504], order: 0,
    end: { x: 0, y: -0.4889, width: 0.5463 },
    wide: { x: 0.17, y: 0.29, width: 232, turn: -7 },
    narrow: { x: 0.235, y: 0.262, width: 112, turn: -6 } },
  { name: 'logo', file: 'logo.webp', size: [172, 80], order: 1,
    end: { x: -0.3861, y: -0.5398, width: 0.0796 },
    wide: { x: 0.345, y: 0.215, width: 56, turn: 5 },
    narrow: { x: 0.5, y: 0.215, width: 32, turn: 6 } },
  { name: 'people', file: 'people.webp', size: [1496, 794], order: 3,
    end: { x: 0, y: 0.4412, width: 0.6926 },
    wide: { x: 0.15, y: 0.66, width: 252, turn: -4 },
    narrow: { x: 0.215, y: 0.8, width: 116, turn: -4 } },
  { name: 'lamp', file: 'lamp.webp', size: [348, 364], order: 5,
    end: { x: -0.4167, y: 0.5407, width: 0.1611 },
    wide: { x: 0.69, y: 0.87, width: 96, turn: -6 },
    narrow: { x: 0.8, y: 0.915, width: 48, turn: -6 } },
  { name: 'bubble', file: 'bubble.webp', size: [564, 294], order: 6,
    end: { x: 0.362, y: 0.381, width: 0.2611 },
    wide: { x: 0.86, y: 0.66, width: 168, turn: 6 },
    narrow: { x: 0.8, y: 0.74, width: 88, turn: 5 } },
  { name: 'plaque', file: 'plaque.webp', size: [888, 118], order: 4,
    end: { x: 0, y: 0.594, width: 0.4111 },
    wide: { x: 0.325, y: 0.9, width: 186, turn: 4 },
    narrow: { x: 0.43, y: 0.945, width: 104, turn: 3 } },
];

const RUN = 3400; // ms, from the first movement to the finished poster
const WAIT = 900; // ms, the sketch stands still first
const LOWER = 34; // px, the poster's middle lies below the stage's

const part = (x: number, from: number, to: number) => Math.min(1, Math.max(0, (x - from) / (to - from)));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The parts of a poster lie around a sketch, move into their places, and the poster is there. */
export const Opening: React.FC = () => (
  <header className={s.hero}>
    <Scene />
    <div className={s.intro}>
      <h1>{opening.title}</h1>
      <p>{opening.lead}</p>
    </div>
  </header>
);

const Scene: React.FC = () => {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = scene.current;
    /* the styles show the finished poster instead */
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const find = <T extends Element>(what: string) => stage.querySelector<T>(`[data-part='${what}']`)!;
    const ground = find<HTMLElement>('ground');
    const sketch = find<SVGElement>('sketch');
    const onGround = find<SVGElement>('sketch-on-ground');
    const pieces = PIECES.map((piece) => ({
      ...piece,
      picture: find<HTMLImageElement>(piece.name),
      places: stage.querySelectorAll<SVGGElement>(`[data-place='${piece.name}']`),
    }));

    let poster = 0, width = 0, height = 0, narrow = false;
    let progress = 0, startedAt = 0, frame = 0;
    let timer: number | undefined;
    let running = false, ready = false, seen = false, gone = false;

    const draw = () => {
      const scale = (narrow ? 0.47 : 0.62) + (narrow ? 0.53 : 0.38) * ease(part(progress, 0.04, 0.46));
      const midX = width / 2;
      const midY = height / 2 + LOWER;
      const area = Math.min(width, 1080);
      const place = `translate(-50%, -50%) scale(${scale})`;

      /* the ground rises from below; above its edge the sketch is drawn for the stage, below it for the ground */
      const tall = poster * 1.25 * scale;
      const below = (1 - ease(part(progress, 0.03, 0.34))) * (height - midY + tall / 2 + 6);
      const edge = (below / tall) * 100;
      ground.style.visibility = below > tall + 2 * (height - midY) ? 'hidden' : 'visible';
      ground.style.transform = `translate(0, ${below}px) ${place}`;
      sketch.style.transform = onGround.style.transform = place;
      sketch.style.clipPath = `inset(-3% -3% ${Math.max(0, 100 - edge)}% -3%)`;
      onGround.style.clipPath = `inset(${Math.min(100, edge)}% -3% -3% -3%)`;
      sketch.style.opacity = onGround.style.opacity = String((1 - 0.5 * part(progress, 0.05, 0.14)) * (1 - part(progress, 0.3, 0.6)));

      pieces.forEach(({ picture, places, end, order, ...piece }) => {
        const start = narrow ? piece.narrow : piece.wide;
        const way = ease(part(progress, 0.06 + order * 0.055, 0.5 + order * 0.055));
        const fromX = (width - area) / 2 + start.x * area;
        const fromY = start.y * height;
        const x = fromX + (midX + end.x * poster * scale - fromX) * way;
        const y = fromY + (midY + end.y * poster * scale - fromY) * way;
        const first = (start.width / (end.width * poster)) * (narrow ? 1 : Math.min(1, Math.max(0.62, height / 640)));
        picture.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${start.turn * (1 - way)}deg) scale(${first + (scale - first) * way})`;
        places.forEach((g) => (g.style.opacity = String(1 - part(way, 0.72, 0.97))));
      });
    };

    const measure = () => {
      poster = ground.offsetWidth;
      width = stage.clientWidth;
      height = stage.clientHeight;
      narrow = window.innerWidth <= 860;
      draw();
    };
    const step = (now: number) => {
      if (!running) return;
      startedAt = startedAt || now;
      progress = Math.min(1, (now - startedAt) / RUN);
      draw();
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      progress = startedAt = 0;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      draw();
    };
    const start = () => {
      if (running || !ready) return;
      stop();
      running = true;
      timer = window.setTimeout(() => (frame = requestAnimationFrame(step)), WAIT);
    };

    /* from here on the pieces are placed by draw(), at the very spot where the styles had them */
    stage.classList.add(s.live);
    measure();
    window.addEventListener('resize', measure);
    const watch = new IntersectionObserver((e) => {
      const { intersectionRatio } = e[e.length - 1];
      if (intersectionRatio > 0.35) {
        seen = true;
        start();
      } else if (intersectionRatio === 0 && seen) {
        seen = false;
        stop();
      }
    }, { threshold: [0, 0.36] });
    watch.observe(stage);
    Promise.all([
      ...[...pieces.map((p) => p.picture), ...ground.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)),
      document.fonts?.ready,
    ]).then(() => {
      if (gone) return;
      ready = true;
      if (!running) measure();
      if (seen) start();
    });

    return () => {
      gone = true;
      running = false;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
      watch.disconnect();
      stage.classList.remove(s.live);
    };
  }, []);

  return (
    <div ref={scene} className={s.scene} role="img" aria-label={opening.scene}>
      <Sketch name="sketch" />
      <div className={s.ground} data-part="ground">
        <Image src={`${PICTURES}ground.webp`} width={1080} height={1350} alt="" priority unoptimized />
      </div>
      <Sketch name="sketch-on-ground" className={s.onGround} />
      <Image className={s.finished} src={`${PICTURES}final.webp`} width={1080} height={1350} alt="" unoptimized />
      {PIECES.map((p) => (
        <Image
          key={p.name}
          className={s.piece}
          data-part={p.name}
          src={PICTURES + p.file}
          width={p.size[0]}
          height={p.size[1]}
          alt=""
          priority
          unoptimized
          style={{
            '--size': p.end.width,
            '--x': p.wide.x, '--y': p.wide.y, '--start': p.wide.width, '--turn': `${p.wide.turn}deg`,
            '--nx': p.narrow.x, '--ny': p.narrow.y, '--nstart': p.narrow.width, '--nturn': `${p.narrow.turn}deg`,
          } as React.CSSProperties}
        />
      ))}
      <div className={s.calendarLine}>
        <b>{opening.line.day}</b>
        <span>{opening.line.job}</span>
        <i>{opening.line.size}</i>
      </div>
    </div>
  );
};

/** The sketch: a frame and, for every piece, its place and a word in it. */
const PLACES: { name: Name; d: string; x: number; y: number; size: number; onLines?: boolean }[] = [
  { name: 'title', x: 540, y: 168, size: 74,
    d: 'M256 34Q542 37 825 36Q829 148 827 253Q543 260 249 255Q246 140 256 34Z' },
  { name: 'logo', x: 132, y: 170, size: 52,
    d: 'M80 67Q136 62 194 56Q190 91 183 122Q131 127 73 124Q82 102 80 67Z' },
  { name: 'card', x: 540, y: 660, size: 78, onLines: true,
    d: 'M26 293Q539 292 1058 295Q1058 634 1060 974Q540 977 19 976Q26 638 26 293ZM236 300Q241 640 233 970M442 300Q447 640 439 970M648 300Q653 640 645 970M850 300Q855 640 847 970M34 430Q540 436 1046 428M34 568Q540 574 1046 566M34 706Q540 712 1046 704M34 842Q540 848 1046 840' },
  { name: 'people', x: 540, y: 1160, size: 74,
    d: 'M190 1011Q531 1008 882 1013Q880 1137 884 1265Q539 1260 196 1254Q194 1134 190 1011Z' },
  { name: 'lamp', x: 92, y: 1238, size: 54,
    d: 'M12 1119Q94 1114 164 1121Q160 1218 166 1323Q89 1322 18 1325Q14 1222 12 1119Z' },
  { name: 'bubble', x: 985, y: 1095, size: 54,
    d: 'M901 1007Q986 1013 1063 1009Q1070 1069 1065 1141Q981 1138 907 1143Q901 1073 901 1007Z' },
  { name: 'plaque', x: 540, y: 1326, size: 48,
    d: 'M324 1277Q537 1281 746 1279Q751 1313 748 1337Q545 1332 330 1339Q322 1304 324 1277Z' },
];

const Sketch: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => (
  <svg className={`${s.sketch} ${className}`} data-part={name} viewBox="-14 -14 1108 1378" aria-hidden="true">
    <path className={s.edge} d="M3 4Q542 4 1085 6Q1080 676 1074 1345Q537 1349 -4 1347Q4 680 3 4Z" />
    {PLACES.map((p) => (
      <g key={p.name} data-place={p.name}>
        <path d={p.d} />
        <text x={p.x} y={p.y} fontSize={p.size} className={p.onLines ? s.onLines : undefined}>{opening.places[p.name]}</text>
      </g>
    ))}
  </svg>
);
