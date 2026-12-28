import React from 'react';
import Image from 'next/image';

export type PictureText = { file: string; width: number; height: number; description: string };

/** One picture of the page, served as the file it is. Loads late unless it is `first`. */
export const Picture: React.FC<{ picture: PictureText; className?: string; first?: boolean }> = ({ picture, className, first }) => (
  <Image
    className={className}
    src={`/images/work/about/${picture.file}`}
    width={picture.width}
    height={picture.height}
    alt={picture.description}
    priority={first}
    unoptimized
  />
);
