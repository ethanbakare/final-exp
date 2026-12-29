import React, { useState } from 'react';
import { Choices } from '../shared/Choices';
import { Phone } from '../shared/Phone';
import shared from '../shared/work.module.css';
import { trace } from '../texts/trace';
import { PICTURES } from './pictures';
import s from './trace.module.css';

const { ways, phoneClock } = trace;

/* the height of each line in the picture of a voice */
const WAVE = Array.from({ length: 46 }, (_, i) => Math.floor(5 + Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.21)) * 27));

/** Three buttons, a sentence, and the phone that goes with it. */
export const WaysToAdd: React.FC = () => {
  const [way, setWay] = useState('say');
  return (
    <div className={`${shared.panel} ${s.ways}`}>
      <div className={s.waysLeft}>
        <Choices name={ways.buttonsName} options={ways.list} chosen={way} onChoose={setWay} className={s.waysButtons} />
        <div className={s.said}>
          <div className={s.bubble}>
            {ways.list.find((w) => w.id === way)?.words}
            {way === 'say' && (
              <div className={s.wave}>
                {WAVE.map((height, i) => (
                  <i key={i} style={{ height }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className={s.phones}>
        {ways.list.map((w) => (
          <Phone
            key={w.id}
            picture={w.picture}
            folder={PICTURES}
            clock={phoneClock}
            paper={w.id === 'snap' ? 'black' : 'white'}
            className={`${s.phone} ${w.id === way ? s.on : ''}`}
          />
        ))}
      </div>
    </div>
  );
};
