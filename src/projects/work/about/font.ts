/** The page's Inter: the same file as the bar's, with the 600 the phone's clock needs. */
import localFont from 'next/font/local';

export const inter = localFont({
  src: '../../site-nav/fonts/inter-var-latin.woff2',
  weight: '400 600',
  style: 'normal',
  variable: '--about-inter',
  display: 'swap',
  adjustFontFallback: false,
});
