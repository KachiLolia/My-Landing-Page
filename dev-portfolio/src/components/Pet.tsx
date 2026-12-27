'use client';

import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '@/lib/browser';
import type { SpriteName } from '@/lib/sprites';
import { Pixel } from './Pixel';

interface PetProps {
  label: string;
  /** Two frames, shown in turn while it moves. */
  frames: [SpriteName, SpriteName];
  /** Shown while it stands still. */
  rest: SpriteName;
  says: string[];
  /** The desktop is on screen. Pets wait while it is not. */
  active: boolean;
  start?: number;
  scale?: number;
  flies?: boolean;
}

/** Wanders along the bottom of a desktop. Tap it and it talks. */
export function Pet({ label, frames, rest, says, active, start = 20, scale = 3, flies }: PetProps) {
  const [x, setX] = useState(start);
  const [walk, setWalk] = useState({ on: false, left: false, ms: 0 });
  const [line, setLine] = useState<number | null>(null);
  const [taps, setTaps] = useState(0);
  const talking = line !== null;

  useEffect(() => {
    if (!active || talking || prefersReducedMotion()) return;
    let timer: ReturnType<typeof setTimeout>;
    let at = x;
    const stroll = () => {
      const to = 4 + Math.random() * 74;
      const ms = Math.abs(to - at) * 130;
      setWalk({ on: true, left: to < at, ms });
      setX(to);
      at = to;
      timer = setTimeout(() => {
        setWalk((w) => ({ ...w, on: false }));
        timer = setTimeout(stroll, 2000 + Math.random() * 4000);
      }, ms);
    };
    timer = setTimeout(stroll, 1200);
    return () => {
      clearTimeout(timer);
      setWalk((w) => ({ ...w, on: false }));
    };
    // `x` is only the starting point; restarting on every step would stop the walk.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, talking]);

  useEffect(() => {
    if (line === null) return;
    const timer = setTimeout(() => setLine(null), 1800);
    return () => clearTimeout(timer);
  }, [line, taps]);

  return (
    <button
      type="button"
      className={`pet ${flies ? 'pet-flies' : ''}`}
      style={{ left: `${x}%`, transitionDuration: `${walk.on ? walk.ms : 0}ms` }}
      aria-label={label}
      onClick={() => {
        setLine(taps % says.length);
        setTaps(taps + 1);
      }}
    >
      {line !== null && <span className="speech" role="status">{says[line]}</span>}
      <span key={taps} className={taps ? 'pet-hop' : undefined}>
        <span className={`block ${walk.left ? '-scale-x-100' : ''} ${walk.on || flies ? 'pet-walk' : ''}`}>
          {walk.on || flies ? (
            <>
              <Pixel name={frames[0]} scale={scale} />
              <Pixel name={frames[1]} scale={scale} />
            </>
          ) : (
            <Pixel name={rest} scale={scale} />
          )}
        </span>
      </span>
    </button>
  );
}
