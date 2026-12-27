import type { ReactNode } from 'react';
import { Bits, type Bit } from './Pixel';

export interface DeskProps {
  /** This desktop is the one on screen. */
  active: boolean;
}

interface Props extends DeskProps {
  id: string;
  label: string;
  bits: Bit[];
  /** Scenery and pets along the bottom edge. */
  floor?: ReactNode;
  children: ReactNode;
}

/** One desktop. Its colours come from the `.desk-<id>` rules in globals.css. */
export function Desk({ id, label, active, bits, floor, children }: Props) {
  return (
    <section id={id} className={`desk desk-${id}`} aria-label={label} data-active={active}>
      <Bits bits={bits} />
      <div className="desk-scroll">
        <div className="desk-inner">{children}</div>
      </div>
      <div className="floor">{floor}</div>
    </section>
  );
}
