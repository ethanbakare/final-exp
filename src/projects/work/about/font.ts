/** The serif of the home page's headline, taken when the site is built and served by the site itself.
 *  Declared here again, because the home page's font file would bring its three other fonts along. */
import { Frank_Ruhl_Libre } from 'next/font/google';

export const aboutSerif = Frank_Ruhl_Libre({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--about-serif',
  display: 'swap',
});
