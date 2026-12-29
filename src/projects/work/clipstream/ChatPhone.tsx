import React from 'react';
import Image from 'next/image';
import type { Picture } from '../shared/Phone';
import shared from '../shared/work.module.css';
import { PICTURES } from './pictures';
import s from './clipstream.module.css';

/** A phone with a picture of the whole screen, its status bar included.
 *  `low`: its upper end runs out of the panel, not the lower one. `whole`: nothing is cut off. */
export const ChatPhone: React.FC<{ picture: Picture; low?: boolean; whole?: boolean; className?: string; first?: boolean }> = ({ picture, low = false, whole = false, className = '', first = false }) => (
  <div className={`${shared.phone} ${whole ? s.whole : low ? s.low : shared.cut} ${className}`}>
    <div className={`${shared.screen} ${s.darkScreen}`}>
      <Image src={PICTURES + picture.file} width={picture.width} height={picture.height} alt={picture.description} priority={first} unoptimized />
    </div>
  </div>
);
