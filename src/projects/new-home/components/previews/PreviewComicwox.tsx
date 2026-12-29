/**
 * COMICWOX preview for the home page and projects cards: five posted stickers on the
 * paper they were posted on, one after the other. It rests while the card is out of
 * sight, and shows only the two hands to people who want less movement.
 */
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const DIR = '/images/new-home/comicwox/';
const EACH = 900; // ms a sticker stands

type Sticker = { file: string; size: [number, number]; width: number; top: string; turn: number; edge?: 'left' | 'right' };

const FRAMES: Sticker[][] = [
  [
    { file: 'hand-left.webp', size: [678, 262], width: 226, top: '33%', turn: -4, edge: 'left' },
    { file: 'hand-right.webp', size: [678, 239], width: 226, top: '60%', turn: -3, edge: 'right' },
  ],
  [{ file: 'speech-bubble.webp', size: [660, 469], width: 220, top: '46%', turn: 0 }],
  [{ file: 'permission.webp', size: [636, 499], width: 212, top: '46%', turn: 0 }],
  [{ file: 'phone-in-hand.webp', size: [354, 618], width: 118, top: '47%', turn: 0 }],
  [{ file: 'gold-seal.webp', size: [540, 550], width: 180, top: '46%', turn: -4 }],
];

const place = ({ width, size, top, turn, edge }: Sticker): React.CSSProperties => ({
  position: 'absolute',
  width,
  height: 'auto',
  maxWidth: 'none',
  top,
  marginTop: (-width * size[1]) / size[0] / 2,
  ...(edge ? { [edge]: -26 } : { left: '50%', marginLeft: -width / 2 }),
  transform: `rotate(${turn}deg)`,
  filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.24))',
});

const PreviewComicwox: React.FC = () => {
  const card = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!card.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let clock: number | undefined;
    const watch = new IntersectionObserver((e) => {
      clearInterval(clock);
      if (e[e.length - 1].isIntersecting) clock = window.setInterval(() => setNow((i) => (i + 1) % FRAMES.length), EACH);
    });
    watch.observe(card.current);
    return () => {
      clearInterval(clock);
      watch.disconnect();
    };
  }, []);

  return (
    <div ref={card} className="paper" aria-hidden="true">
      {FRAMES.map((stickers, i) => (
        <div key={i} className={`frame ${i === now ? 'on' : ''}`}>
          {stickers.map((sticker) => (
            <Image key={sticker.file} src={DIR + sticker.file} width={sticker.size[0]} height={sticker.size[1]} alt="" draggable={false} loading="eager" unoptimized style={place(sticker)} />
          ))}
        </div>
      ))}
      <style jsx>{`
        .paper {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #f3f1ef url(${DIR}paper.webp) center / cover;
        }
        .frame {
          position: absolute;
          inset: 0;
          opacity: 0;
        }
        .on {
          opacity: 1;
          animation: comicwox-sticker 0.1s linear;
        }
        @keyframes comicwox-sticker {
          from { transform: scale(1.045); }
        }
        @media (prefers-reduced-motion: reduce) {
          .on { animation: none; }
        }
      `}</style>
    </div>
  );
};

export default PreviewComicwox;
