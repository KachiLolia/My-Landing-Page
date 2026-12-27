import type { CSSProperties } from 'react';
import { sprites, type SpriteName } from '@/lib/sprites';

const cache = new Map<SpriteName, [colour: string, d: string][]>();

/**
 * One shape per colour, not one per square: far less for the browser to draw.
 * Where a square sits on top of an earlier one, a new layer starts, so the order is kept.
 */
function shapes(name: SpriteName) {
  const known = cache.get(name);
  if (known) return known;
  const done: [string, string][] = [];
  let layer = new Map<string, string>();
  let covered = new Set<string>();
  for (const [x, y, w, h, colour] of sprites[name].rects) {
    const cells: string[] = [];
    for (let cy = y; cy < y + h; cy++) for (let cx = x; cx < x + w; cx++) cells.push(`${cx},${cy}`);
    if (cells.some((cell) => covered.has(cell))) {
      done.push(...layer);
      layer = new Map();
      covered = new Set();
    }
    cells.forEach((cell) => covered.add(cell));
    layer.set(colour, `${layer.get(colour) ?? ''}M${x} ${y}h${w}v${h}h${-w}z`);
  }
  done.push(...layer);
  cache.set(name, done);
  return done;
}

/** One sprite. `scale` is how many screen pixels each art pixel takes. */
export function Pixel({ name, scale = 3, className }: { name: SpriteName; scale?: number; className?: string }) {
  const { w, h } = sprites[name];
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {shapes(name).map(([colour, d], i) => (
        <path key={i} d={d} fill={colour} />
      ))}
    </svg>
  );
}

export interface Bit {
  name: SpriteName;
  /** Position in the desktop, in percent. */
  x: number;
  y: number;
  scale?: number;
  move?: 'float' | 'spin' | 'drift' | 'twinkle' | 'still';
  /** Leave off small screens, where it would sit behind text. */
  wide?: boolean;
}

/** Decoration scattered behind the windows. */
export function Bits({ bits }: { bits: Bit[] }) {
  return (
    <div className="bits" aria-hidden="true">
      {bits.map(({ name, x, y, scale, move = 'float', wide }, i) => (
        <span
          key={i}
          className={`bit bit-${move} ${wide ? 'max-lg:hidden' : ''}`}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 1.7}s` } as CSSProperties}
        >
          <Pixel name={name} scale={scale} />
        </span>
      ))}
    </div>
  );
}
