import { sprites, type SpriteName } from '@/lib/sprites';

/** A pixel folder that opens and lifts its papers on hover or focus. */
export function Folder({ name, icon, alt, onOpen }: { name: string; icon: SpriteName; alt: boolean; onOpen: () => void }) {
  const { w, h, rects } = sprites[icon];
  const size = Math.min(12 / w, 10 / h, 1);
  return (
    <button type="button" className={`folder ${alt ? 'folder-alt' : ''}`} onClick={onOpen} aria-haspopup="dialog">
      <svg viewBox="0 0 32 30" shapeRendering="crispEdges" aria-hidden="true">
        <path className="f-line" d="M2 6h1V5h11v1h1v1h1v1h14v1h1v18h-1v1H2v-1H1V7h1z" />
        <path className="f-back" d="M3 6h10v1h1v1h1v1h14v18H2V7h1z" />
        <g className="f-paper">
          <path className="f-line" d="M5 7h22v15H5z" />
          <path fill="#fff8ee" d="M6 8h20v13H6z" />
          <path className="f-ink" d="M8 10h9v1H8zM8 12h15v1H8zM8 14h12v1H8z" />
        </g>
        <g className="f-front">
          <path className="f-line" d="M1 12h30v15h-1v1H2v-1H1z" />
          <path className="f-face" d="M2 13h28v14H2z" />
          <path className="f-shine" d="M3 14h26v1H3zM3 15h1v4H3z" />
          <g transform={`translate(${16 - (w * size) / 2} ${20.5 - (h * size) / 2}) scale(${size})`}>
            {rects.map(([x, y, rw, rh, colour], i) => (
              <rect key={i} x={x} y={y} width={rw} height={rh} fill={colour} />
            ))}
          </g>
        </g>
      </svg>
      <span>{name}</span>
    </button>
  );
}
