'use client';

import { useState } from 'react';

const POSES = [
  { file: 'corset-pixel.png', height: 123, says: 'hi, come in', alt: 'in big glasses, a white blouse and a corset top' },
  { file: 'peace-pixel.png', height: 105, says: 'peace!', alt: 'in glasses, holding up a peace sign' },
  { file: 'sideeye-pixel.png', height: 118, says: 'is that a bug?', alt: 'giving a side eye' },
];

/** Pixel portrait. Tap it for another pose. */
export function Portrait() {
  const [taps, setTaps] = useState(0);
  const pose = POSES[taps % POSES.length];

  return (
    <button type="button" className="portrait" onClick={() => setTaps(taps + 1)}>
      <span className="speech" aria-hidden="true">{pose.says}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={taps}
        className={taps ? 'portrait-in' : undefined}
        src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/assets/photos/${pose.file}`}
        width={102}
        height={pose.height}
        alt={`Pixel art portrait of Lolia ${pose.alt}. Press for another pose.`}
      />
    </button>
  );
}
