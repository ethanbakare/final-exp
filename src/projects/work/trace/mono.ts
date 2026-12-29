/** The letters of the paper receipt. */
import localFont from 'next/font/local';

export const mono = localFont({
  src: [
    { path: '../../../../public/fonts/JetBrainsMono/JetBrainsMono-Medium.woff2', weight: '500' },
    { path: '../../../../public/fonts/JetBrainsMono/JetBrainsMono-SemiBold.woff2', weight: '600' },
  ],
  variable: '--trace-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});
