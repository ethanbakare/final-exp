import React, { useEffect, useRef, useState } from 'react';

/** Shows its children only while it is on the screen or close to it. Its class must give it a
 *  fixed size, so that nothing on the page moves when they come and go. With `once` they stay
 *  after their first time. */
export const NearScreen: React.FC<{ className: string; margin?: string; once?: boolean; children: React.ReactNode }> = ({ className, margin = '120px', once = false, children }) => {
  const room = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!room.current) return;
    const watch = new IntersectionObserver((seen) => {
      const now = seen[seen.length - 1].isIntersecting;
      setNear(now);
      if (once && now) watch.disconnect();
    }, { rootMargin: margin });
    watch.observe(room.current);
    return () => watch.disconnect();
  }, [margin, once]);
  return (
    <div ref={room} className={className}>
      {near && children}
    </div>
  );
};
