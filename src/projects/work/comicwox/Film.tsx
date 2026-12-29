import React, { useEffect, useRef } from 'react';
import { PICTURES } from './pictures';
import type { FilmText } from '../texts/comicwox';

/** Plays it. Where the phone says no (low power), the film's own buttons appear. */
export const play = (video: HTMLVideoElement) => {
  video.play().catch(() => {
    if (video.paused) video.controls = true;
  });
};

type Props = {
  film: FilmText;
  className?: string;
  /** Who starts and stops it: itself, while it is on the screen, or the part around it. */
  led?: boolean;
};

/** A silent film that plays only while it is seen. Its first picture lies behind it, so there is never a gap. */
export const Film = React.forwardRef<HTMLVideoElement, Props>(({ film, className, led = false }, outer) => {
  const own = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const video = own.current;
    if (!video) return;
    video.muted = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.controls = true;
      return;
    }
    if (led) return;
    const watch = new IntersectionObserver((seen) => {
      if (seen[seen.length - 1].isIntersecting) play(video);
      else video.pause();
    }, { threshold: 0.2 });
    watch.observe(video);
    return () => watch.disconnect();
  }, [led]);

  const still = `${PICTURES}${film.film}.jpg`;
  return (
    <video
      ref={(el) => {
        own.current = el;
        if (typeof outer === 'function') outer(el);
        else if (outer) outer.current = el;
      }}
      className={className}
      src={`${PICTURES}${film.film}.mp4`}
      poster={still}
      width={film.width}
      height={film.height}
      style={{ background: `url(${still}) center / 100% 100%` }}
      aria-label={film.description}
      muted
      loop
      playsInline
      preload="none"
    />
  );
});
Film.displayName = 'Film';
