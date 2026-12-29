import React from 'react';
import { PICTURES } from './pictures';
import s from './about.module.css';

/* The three stickers. Drawn here is only what moves or changes colour; the rest are pictures. */

const Picture: React.FC<{ file: string; className: string }> = ({ file, className }) => (
  // eslint-disable-next-line @next/next/no-img-element -- its size comes from the sticker, and it is decoded by hand before it shows
  <img className={className} src={PICTURES + file} alt="" draggable={false} fetchPriority="low" />
);

/** The computer: letters that type themselves, a cursor, a lamp, a screen that goes dark when it is chosen. */
const Computer: React.FC = () => (
  <>
    <Picture file="shadow-mac.webp" className={s.shadow} />
    <svg className={s.art} viewBox="0 0 196 230" fill="none">
    <rect x="16.8906" y="19.9102" width="156" height="209" rx="4" transform="rotate(-2 16.8906 19.9102)" fill="#F3EEE6"/>
    <rect x="16.8906" y="19.9102" width="156" height="209" rx="4" transform="rotate(-2 16.8906 19.9102)" fill="url(#about-mac-foot)" fillOpacity="0.4"/>
    <rect y="6.5625" width="188" height="213" rx="8" transform="rotate(-2 0 6.5625)" fill="#F0ECE7"/>
    <rect y="6.5625" width="188" height="213" rx="8" transform="rotate(-2 0 6.5625)" fill="url(#about-mac-body)" fillOpacity="0.02"/>
    <g filter="url(#about-mac-inner)">
    <rect x="19.0703" y="24.8398" width="151" height="120" rx="4" transform="rotate(-2 19.0703 24.8398)" fill="#7E7A79" className={s.glass}/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M31.5886 53.8992L35.2437 53.7716L35.6266 64.7369L39.2817 64.6092L39.1541 60.9541L42.8092 60.8265L42.9368 64.4816L46.5919 64.354L46.209 53.3887L49.8641 53.261L50.5023 71.5365L46.8472 71.6642L46.7196 68.0091L43.0645 68.1367L42.9368 64.4816L39.2817 64.6092L39.4094 68.2643L35.7543 68.392L35.8819 72.0471L32.2268 72.1747L31.5886 53.8992Z" fill="white"/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M54.1574 71.4089L53.5192 53.1334L57.1743 53.0058L57.4296 60.316L64.7398 60.0607L64.4845 52.7505L68.1396 52.6228L68.7778 70.8983L65.1227 71.026L64.8674 63.7158L57.5572 63.971L57.8125 71.2812L54.1574 71.4089Z" fill="white"/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M75.9604 66.988L72.3053 67.1156L71.9223 56.1503L75.5774 56.0227L75.4498 52.3676L82.76 52.1123L82.8876 55.7674L86.5427 55.6397L86.9256 66.605L83.2705 66.7327L83.3982 70.3878L76.088 70.643L75.9604 66.988ZM75.9604 66.988L83.2705 66.7327L82.8876 55.7674L75.5774 56.0227L75.9604 66.988Z" fill="white"/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M101.035 51.4741L104.691 51.3464L105.329 69.6219L101.674 69.7496L101.035 51.4741Z" fill="white"/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M119.949 69.1114L119.439 54.491L123.094 54.3634L122.966 50.7083L130.276 50.453L130.404 54.1081L134.059 53.9804L134.57 68.6008L130.914 68.7285L130.659 61.4183L123.349 61.6735L123.604 68.9837L119.949 69.1114ZM123.221 58.0185L130.532 57.7632L130.404 54.1081L123.094 54.3634L123.221 58.0185Z" fill="white"/>
    <path className={s.letter} data-part="letter" fillRule="nonzero" d="M141.88 68.3456L138.225 68.4732L137.586 50.1977L141.242 50.0701L141.369 53.7252L145.024 53.5975L145.152 57.2526L148.807 57.125L148.679 53.4699L152.334 53.3422L152.207 49.6871L155.862 49.5595L156.5 67.835L152.845 67.9626L152.462 56.9973L148.807 57.125L148.935 60.7801L145.28 60.9077L145.152 57.2526L141.497 57.3803L141.88 68.3456Z" fill="white"/>
    <rect className={s.shine} x="151.906" y="38.582" width="5.89844" height="57.9814" transform="rotate(-2 151.906 38.582)" fill="#D9D9D9" fillOpacity="0.1"/>
    <rect x="62.7969" y="41.6914" width="5.89844" height="89.1611" transform="rotate(-92 62.7969 41.6914)" fill="#D9D9D9" fillOpacity="0.1"/>
    <rect className={s.cursor} x="62.3203" y="90.8438" width="62.7676" height="3.65283" transform="rotate(-2 62.3203 90.8438)" fill="white"/>
    </g>
    <rect width="86" height="5" rx="2.5" transform="matrix(0.999391 -0.0348995 -0.0348995 -0.999391 88.9375 163.621)" fill="#B5B5B5" fillOpacity="0.7"/>
    <rect className={s.lamp} x="36.9844" y="165.434" width="13" height="5" rx="2.5" transform="rotate(178 36.9844 165.434)" fill="#82AC57" fillOpacity="0.76"/>
    <defs>
    <filter id="about-mac-inner" x="19.0703" y="19.5703" width="155.094" height="128.195" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
    <feOffset dy="3"/>
    <feGaussianBlur stdDeviation="3"/>
    <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
    <feBlend mode="normal" in2="shape" result="effect1_innerShadow"/>
    </filter>
    <linearGradient id="about-mac-foot" x1="94.8906" y1="199.7" x2="94.8906" y2="228.91" gradientUnits="userSpaceOnUse">
    <stop offset="0.56" stopColor="white" stopOpacity="0"/>
    <stop offset="1" stopColor="white"/>
    </linearGradient>
    <linearGradient id="about-mac-body" x1="94" y1="6.5625" x2="94" y2="219.563" gradientUnits="userSpaceOnUse">
    <stop offset="0.56" stopOpacity="0"/>
    <stop offset="1"/>
    </linearGradient>
    </defs>
    </svg>
  </>
);

/** The green tag: only its magnifying glass moves. */
const Tag: React.FC = () => (
  <>
    <Picture file="shadow-tag.webp" className={s.shadow} />
    <Picture file="tag.svg" className={s.art} />
    <svg className={`${s.art} ${s.over}`} viewBox="0 0 264 166" fill="none">
      <g className={s.glassToRead}>
        <path d="M229.451 71.1301C227.166 72.792 224.366 73.5911 221.548 73.3859C218.729 73.1807 216.075 71.9844 214.054 70.009L202.509 78.3974C202.337 78.5237 202.142 78.6147 201.935 78.6651C201.727 78.7155 201.512 78.7242 201.302 78.6909C201.091 78.6575 200.889 78.5827 200.708 78.4708C200.526 78.3588 200.369 78.212 200.245 78.0388L199.685 77.2783C199.434 76.9282 199.331 76.4935 199.398 76.0681C199.465 75.6427 199.698 75.261 200.044 75.0057L211.618 66.6043C210.638 64.5519 210.262 62.2627 210.536 60.0046C210.809 57.7464 211.72 55.613 213.163 53.8541C214.605 52.0952 216.518 50.7837 218.679 50.0731C220.84 49.3625 223.158 49.2822 225.363 49.8418C227.568 50.4013 229.568 51.5774 231.128 53.2324C232.688 54.8875 233.745 56.9528 234.174 59.1866C234.603 61.4204 234.386 63.7302 233.55 65.8454C232.713 67.9606 231.292 69.7938 229.451 71.1301Z" fill="white"/>
        <path d="M223.695 53.3182C221.818 53.0235 219.897 53.3885 218.259 54.351C216.622 55.3134 215.368 56.8139 214.713 58.5968C214.057 60.3797 214.04 62.3348 214.664 64.129C215.288 65.9232 216.514 67.4456 218.135 68.437C219.755 69.4283 221.669 69.8273 223.551 69.5658C225.432 69.3044 227.165 68.3988 228.454 67.0033C229.743 65.6077 230.508 63.8085 230.619 61.9122C230.73 60.0158 230.181 58.1395 229.064 56.6029C227.779 54.8405 225.849 53.6593 223.695 53.3182Z" fill="#22B573"/>
      </g>
    </svg>
  </>
);

/** The record: the disc turns and slides out of its sleeve, the compass looks round. */
const Record: React.FC = () => (
  <>
    <span className={s.disc}>
      <i className={s.rim} />
      <Picture file="disc.webp" className={s.discPicture} />
    </span>
    <Picture file="shadow-cd.webp" className={s.shadow} />
    <Picture file="sleeve.webp" className={s.sleeve} />
    <svg className={s.compass} fill="none" viewBox="0 0 233 182">
    <path d="M129.614 23.7079C122.264 22.806 115.575 28.033 114.673 35.3827C113.771 42.7324 118.998 49.4217 126.348 50.3236C133.698 51.2255 140.387 45.9985 141.289 38.6487C142.191 31.299 136.964 24.6097 129.614 23.7079ZM111.92 35.0449C113.008 26.1745 121.081 19.866 129.952 20.9545C138.822 22.043 145.131 30.1162 144.042 38.9866C142.954 47.857 134.88 54.1654 126.01 53.0769C117.14 51.9885 110.831 43.9152 111.92 35.0449Z" fillRule="evenodd" clipRule="evenodd" fill="#D5DDFB" fillOpacity="0.7" />
    <g className={s.needle}>
    <path d="M126.476 31.8167C124.589 33.0162 123.201 34.8586 122.568 37.0029L121.171 41.737C120.446 44.1953 123.157 46.2382 125.32 44.8629L129.486 42.2147C131.372 41.0151 132.76 39.1727 133.393 37.0285L134.79 32.2944C135.515 29.836 132.804 27.7932 130.641 29.1684L126.476 31.8167ZM128.319 34.2624C126.798 34.0758 125.414 35.1572 125.228 36.6779C125.041 38.1985 126.122 39.5825 127.643 39.7691C129.164 39.9557 130.548 38.8742 130.734 37.3536C130.921 35.833 129.839 34.449 128.319 34.2624Z" fillRule="evenodd" clipRule="evenodd" fill="#D5DDFB" fillOpacity="0.7" />
    </g>
    </svg>
  </>
);

/** In the order of the cards. */
export const DRAWINGS = [Computer, Tag, Record];
