/** Inter for the About page and the case studies, with its optical sizes: big headings are drawn finer than
 *  running text. Taken when the site is built and served by the site itself, like the home page's Inter. */
import { Inter } from 'next/font/google';

export const workInter = Inter({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--work-inter',
  display: 'swap',
});
