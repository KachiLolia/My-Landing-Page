import { Fragment, type ReactNode } from 'react';
import { Pixel } from '@/components/Pixel';
import { FLAVOURS, ICINGS, PAPERS, STAGE, TOPPINGS, WISHES, tiers, type Cake, type Topping } from './cake';
import { sprites } from '@/lib/sprites';

const INK = '#3a2340';
const svg = { viewBox: `0 0 ${STAGE.w} ${STAGE.h}`, shapeRendering: 'crispEdges', 'aria-hidden': true } as const;

/** Where a topping goes, in percent of the board. */
export const placeOf = ({ kind, x, y }: Topping) => ({
  left: `${(x / STAGE.w) * 100}%`,
  top: `${(y / STAGE.h) * 100}%`,
  width: `${(sprites[TOPPINGS[kind].art].w / STAGE.w) * 100}%`,
});

/** The cake itself, on its plate. Unbaked and uniced until `iced`. */
export function Layers({ cake, iced }: { cake: Pick<Cake, 'layers' | 'icing'>; iced: boolean }) {
  const icing = ICINGS[cake.icing].colour;
  return (
    <svg {...svg} className="cake-layers">
      <rect x="6" y="94" width="108" height="4" fill={INK} />
      <rect x="7" y="95" width="106" height="2" fill="#fff8ee" />
      <rect x="40" y="98" width="40" height="4" fill={INK} />
      {tiers(cake.layers).map(({ flavour, x, y, w, h }) => {
        const { colour, shade } = FLAVOURS[flavour];
        return (
          <Fragment key={y}>
            <rect x={x} y={y} width={w} height={h} fill={INK} />
            <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={colour} />
            <rect x={x + 1} y={y + h - 5} width={w - 2} height="4" fill={shade} />
            {iced && (
              <>
                <rect x={x + 1} y={y + 1} width={w - 2} height="6" fill={icing} />
                {Array.from({ length: Math.floor((w - 4) / 8) }, (_, i) => (
                  <rect key={i} x={x + 3 + i * 8} y={y + 7} width="5" height={[3, 6, 2, 5][i % 4]} fill={icing} />
                ))}
              </>
            )}
          </Fragment>
        );
      })}
    </svg>
  );
}

/** A finished cake that cannot be changed. */
export function FinishedCake({ cake }: { cake: Cake }) {
  return (
    <div className="stage">
      <Layers cake={cake} iced />
      {cake.toppings.map((t) => (
        <span key={t.id} className="topping" style={placeOf(t)}><Pixel name={TOPPINGS[t.kind].art} /></span>
      ))}
    </div>
  );
}

/** The closed box, with its ribbon and tag. */
export function CakeBox({ cake, children }: { cake: Cake; children?: ReactNode }) {
  const paper = PAPERS[cake.box].colour;
  const ribbon = PAPERS[cake.ribbon].colour;
  return (
    <div className="stage">
      <svg {...svg} className="cake-layers">
        <rect x="18" y="38" width="84" height="60" fill={INK} />
        <rect x="19" y="39" width="82" height="58" fill={paper} />
        <rect x="19" y="91" width="82" height="6" fill={INK} opacity="0.16" />
        <rect x="12" y="26" width="96" height="16" fill={INK} />
        <rect x="13" y="27" width="94" height="14" fill={paper} />
        <rect x="13" y="37" width="94" height="4" fill={INK} opacity="0.16" />
        <rect x="53" y="27" width="14" height="70" fill={INK} />
        <rect x="54" y="27" width="12" height="70" fill={ribbon} />
      </svg>
      <span className="box-bow"><Pixel name="bow" /></span>
      <p className="box-tag">
        <span>to {cake.to || '...'}</span>
        <span>{WISHES[cake.wish]}</span>
        <span>from {cake.by || '...'}</span>
      </p>
      {children}
    </div>
  );
}
