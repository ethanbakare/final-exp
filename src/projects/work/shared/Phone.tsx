import React from 'react';
import Image from 'next/image';
import s from './work.module.css';

export type Picture = { file: string; width: number; height: number; description: string };

type Props = {
  picture: Picture;
  /** the folder of the page's pictures, with / at both ends */
  folder: string;
  clock: string;
  /** the phone's lower end runs out of the panel; otherwise it is whole, with the bar at the bottom */
  cut?: boolean;
  /** the colour round the picture: the page's own, or always white or black */
  paper?: 'page' | 'white' | 'black';
  className?: string;
};

/** A phone with a picture of its screen. */
export const Phone: React.FC<Props> = ({ picture, folder, clock, cut = false, paper = 'page', className = '' }) => (
  <div className={`${s.phone} ${cut ? s.cut : ''} ${paper === 'page' ? '' : s[paper]} ${className}`}>
    <div className={s.screen}>
      <div className={s.status} aria-hidden="true">
        <span>{clock}</span>
        <StatusIcons />
      </div>
      <Image src={folder + picture.file} width={picture.width} height={picture.height} alt={picture.description} unoptimized />
      {!cut && <div className={s.homeBar} />}
    </div>
  </div>
);

/** Signal, wireless and battery. */
export const StatusIcons: React.FC<{ tip?: boolean }> = ({ tip = false }) => (
  <svg viewBox="0 0 70 13" fill="currentColor" aria-hidden="true">
    <rect y="8" width="3" height="4" rx="1" />
    <rect x="5" y="6" width="3" height="6" rx="1" />
    <rect x="10" y="3" width="3" height="9" rx="1" />
    <rect x="15" y="0" width="3" height="12" rx="1" />
    <path d="M32 2.200c2.700 0 5.100 1 6.900 2.800l1.300-1.400A11.700 11.700 0 0 0 32 .3c-3.200 0-6.100 1.200-8.200 3.300L25.100 5A9.800 9.800 0 0 1 32 2.200m0 4.100c1.600 0 3 .6 4 1.600l1.400-1.400A7.700 7.700 0 0 0 32 4.300c-2.100 0-4 .8-5.400 2.200L28 7.900c1-1 2.400-1.600 4-1.600m0 6 2.700-2.900a3.900 3.900 0 0 0-5.400 0z" />
    <rect x="45.500" y=".5" width="21" height="11" rx="3.500" fill="none" stroke="currentColor" opacity=".4" />
    <rect x="47" y="2" width="18" height="8" rx="2" />
    {tip && <path d="M68 4.200v3.600q1.500-.6 1.500-1.800T68 4.200" />}
  </svg>
);
