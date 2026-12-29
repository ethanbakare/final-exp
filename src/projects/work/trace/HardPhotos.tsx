import React, { useState } from 'react';
import { Choices } from '../shared/Choices';
import shared from '../shared/work.module.css';
import { trace } from '../texts/trace';
import s from './trace.module.css';

const { photos } = trace;
type Kind = 'flat' | 'tilt' | 'dark';
type Reading = (typeof photos.list)[number];

/** A paper receipt under three kinds of photo, and what was read from it. */
export const HardPhotos: React.FC = () => {
  const [kind, setKind] = useState<Kind>('tilt');
  const reading = photos.list.find((l) => l.id === kind) ?? photos.list[0];
  const { receipt } = photos;
  return (
    <div className={`${shared.panel} ${s.photos}`}>
      <Choices name={photos.buttonsName} options={photos.list as (Reading & { id: Kind })[]} chosen={kind} onChoose={setKind} />
      <div className={s.photosGrid}>
        <div className={`${s.table} ${s[kind]}`} role="img" aria-label={photos.receiptDescription}>
          <div className={s.receipt}>
            <b>{receipt.shop}</b>
            {receipt.lines.map(([item, price], i) => (
              <div key={item} className={reading.wrong === i + 1 ? s.marked : undefined}>
                <span>{item}</span>
                <span>{price}</span>
              </div>
            ))}
            <div className={s.total}>
              <span>{receipt.total[0]}</span>
              <span>{receipt.total[1]}</span>
            </div>
          </div>
        </div>
        <div className={s.read}>
          <div aria-live="polite">
            <Read reading={reading} />
          </div>
          {/* unseen, so that the panel keeps the height of the longest */}
          {photos.list.map((l) => (
            <div key={l.id} className={s.spare} aria-hidden="true">
              <Read reading={l} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Read: React.FC<{ reading: Reading }> = ({ reading }) => (
  <>
    <div className={s.bill}>
      <div className={s.shop}>
        <span>{photos.shop}</span>
        <em>{photos.total}</em>
      </div>
      {reading.items.map(([count, name, price], i) => (
        <div key={name} className={reading.wrong === i + 1 ? s.wrong : undefined}>
          <u>{count}</u>
          <span>{name}</span>
          <em>{price}</em>
        </div>
      ))}
      {reading.warning && (
        <div className={s.warning}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.400" strokeLinecap="round">
            <circle cx="7.500" cy="7.500" r="6" />
            <path d="M7.500 4.500v3.500M7.500 10.300v.1" />
          </svg>
          {reading.warning}
        </div>
      )}
    </div>
    <p className={s.below}>
      {reading.wrong > 0 && <i />}
      {reading.below}
    </p>
  </>
);

/** The two tests: a small receipt for each photo, orange where a price was wrong. */
export const Tests: React.FC = () => (
  <div className={s.tests}>
    {photos.tests.map((t) => {
      const few = t.receipts <= 10;
      return (
        <div key={t.result}>
          <span className={few ? s.few : s.many} aria-hidden="true">
            {Array.from({ length: t.receipts }, (_, i) => (
              <SmallReceipt key={i} wrong={i < t.wrong} width={few ? 24 : 15} height={few ? 40 : 25} />
            ))}
          </span>
          <b>{t.result}</b>
          <p>{t.text}</p>
        </div>
      );
    })}
  </div>
);

const SmallReceipt: React.FC<{ wrong: boolean; width: number; height: number }> = ({ wrong, width, height }) => {
  const edge = wrong ? '#e0701c' : 'var(--good)';
  return (
    <svg viewBox="0 0 24 40" width={width} height={height}>
      <path d="M1 1h22v36l-3.700 2-3.700-2-3.600 2-3.700-2-3.600 2L1 37z" fill={wrong ? 'var(--wrong-fill)' : 'var(--right-fill)'} stroke={edge} strokeWidth="1.300" />
      <path d="M5 9h9M5 15h7M5 21h9" stroke="var(--print)" strokeWidth="1.600" strokeLinecap="round" />
      <path d="M5 29h14" stroke={edge} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
