import React, { useEffect, useRef, useState } from 'react';

/** Shows its children only while it is on the screen or close to it. Its class must give it a
 *  fixed size, so that nothing on the page moves when they come and go. */
export const NearScreen: React.FC<{ className: string; margin?: string; children: React.ReactNode }> = ({ className, margin = '120px', children }) => {
  const room = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!room.current) return;
    const watch = new IntersectionObserver((seen) => setNear(seen[seen.length - 1].isIntersecting), { rootMargin: margin });
    watch.observe(room.current);
    return () => watch.disconnect();
  }, [margin]);
  return (
    <div ref={room} className={className}>
      {near && children}
    </div>
  );
};
