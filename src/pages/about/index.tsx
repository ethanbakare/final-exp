import Head from 'next/head';
import { AboutPage } from '@/projects/work/about/AboutPage';
import { about } from '@/projects/work/texts/about';

export default function About() {
  return (
    <>
      <Head>
        <title>{about.tabTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <AboutPage />
    </>
  );
}
