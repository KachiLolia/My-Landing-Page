'use client';

import { useState } from 'react';
import { isMuted, play, setMuted } from '@/lib/sound';

/** Turns game sounds on and off. The choice is remembered on this device. */
export function SoundButton() {
  const [muted, setMutedState] = useState(isMuted);
  return (
    <button
      type="button"
      className="sound-button"
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      onClick={() => {
        setMuted(!muted);
        setMutedState(!muted);
        play('pick');
      }}
    >
      <svg width="26" height="22" viewBox="0 0 13 11" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M0 3h3v5H0zM3 2h1v7H3zM4 1h1v9H4zM5 0h1v11H5z" />
        <path d={muted ? 'M8 3h1v1H8zM12 3h1v1h-1zM9 4h1v1H9zM11 4h1v1h-1zM10 5h1v1h-1zM9 6h1v1H9zM11 6h1v1h-1zM8 7h1v1H8zM12 7h1v1h-1z' : 'M8 4h1v3H8zM9 1h1v1H9zM10 2h1v2h-1zM11 4h1v3h-1zM10 7h1v2h-1zM9 9h1v1H9z'} />
      </svg>
    </button>
  );
}
