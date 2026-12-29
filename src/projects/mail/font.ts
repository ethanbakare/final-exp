import localFont from 'next/font/local';

/** The bar's Inter file with all its weights (the bar itself declares only the two it uses). Loaded with the window. */
export const mailInter = localFont({
  src: '../site-nav/fonts/inter-var-latin.woff2',
  weight: '100 900',
  variable: '--mail-inter',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});
