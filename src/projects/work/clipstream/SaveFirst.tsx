import React, { useId, useState } from 'react';
import { NearScreen } from '../shared/NearScreen';
import shared from '../shared/work.module.css';
import { clipstream } from '../texts/clipstream';
import { VoicePhone } from './VoicePhone';
import s from './clipstream.module.css';

const { save } = clipstream;

/** The switch for aeroplane mode, and the phone that answers it. */
export const SaveFirst: React.FC = () => {
  const [offline, setOffline] = useState(true);
  const id = useId();
  return (
    <div className={`${shared.panel} ${s.save}`}>
      <div className={s.control}>
        <div className={s.switch}>
          <label htmlFor={id}>
            <i>
              <svg width="19" height="19" viewBox="0 0 19 19" fill="#fff">
                <path d="M8 1.500c0-1 .7-1.500 1.500-1.500S11 .5 11 1.500v5l7 4.300v1.900l-7-2.200v4.600l2 1.500V18l-3.500-1L6 18v-1.400l2-1.500v-4.600l-7 2.200v-1.900l7-4.300z" />
              </svg>
            </i>
            {save.switchName}
          </label>
          <input type="checkbox" role="switch" id={id} checked={offline} onChange={(e) => setOffline(e.target.checked)} />
        </div>
        <p aria-live="polite">{offline ? save.whenOn : save.whenOff}</p>
      </div>
      <div className={`${shared.phone} ${shared.cut} ${s.savePhone}`}>
        <div className={shared.screen} role="img" aria-label={save.phoneDescription}>
          <NearScreen once margin="600px" className={s.savePlace}>
            <VoicePhone offline={offline} />
          </NearScreen>
        </div>
      </div>
    </div>
  );
};
