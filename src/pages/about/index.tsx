import Head from 'next/head';
import { AboutPage } from '@/projects/work/about/AboutPage';
import { PICTURES } from '@/projects/work/about/pictures';
import { about } from '@/projects/work/texts/about';

export default function About() {
  return (
    <>
      <Head>
        <title>{about.tabTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover" />
        <link rel="preload" as="image" href={`${PICTURES}card-1.webp`} fetchPriority="high" />
      </Head>
      <AboutPage />
    </>
  );
}
