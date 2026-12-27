'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';

interface WindowProps {
  /** Shown in the title bar, in name.exe style. */
  title: string;
  /** Windows on a desktop alternate between the two accents. */
  accent?: 'p' | 'c';
  className?: string;
  children: ReactNode;
}

const CAN_DRAG = '(min-width: 1024px) and (pointer: fine)';
let topLayer = 10;

/** A desktop window. With a mouse on a large screen, drag it by its title bar. */
export function Window({ title, accent = 'p', className = '', children }: WindowProps) {
  const win = useRef<HTMLElement>(null);
  const offset = useRef({ x: 0, y: 0 });
  const grab = useRef<{ px: number; py: number; x: number; y: number; box: DOMRect; desk: DOMRect } | null>(null);

  function start(e: PointerEvent<HTMLDivElement>) {
    const el = win.current;
    const desk = el?.closest('.desk');
    if (!el || !desk || e.button !== 0 || !window.matchMedia(CAN_DRAG).matches) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    el.style.zIndex = String(++topLayer);
    grab.current = {
      px: e.clientX,
      py: e.clientY,
      ...offset.current,
      box: el.getBoundingClientRect(),
      desk: desk.getBoundingClientRect(),
    };
  }

  function move(e: PointerEvent) {
    const g = grab.current;
    if (!g || !win.current) return;
    // Keep part of the title bar on screen, so a window can always be fetched back.
    const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
    const dx = clamp(e.clientX - g.px, g.desk.left - g.box.right + 90, g.desk.right - g.box.left - 90);
    const dy = clamp(e.clientY - g.py, g.desk.top - g.box.top, g.desk.bottom - g.box.top - 40);
    offset.current = { x: g.x + dx, y: g.y + dy };
    win.current.style.translate = `${offset.current.x}px ${offset.current.y}px`;
  }

  const stop = () => {
    grab.current = null;
  };

  return (
    <section ref={win} className={`win ${accent === 'c' ? 'win-c' : ''} ${className}`}>
      <div className="win-bar" onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
        <h2>{title}</h2>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <i aria-hidden="true" />
      </div>
      <div className="win-body">{children}</div>
    </section>
  );
}

/** Visibly marked stand-in for content that has not been supplied yet. */
export function Todo({ children }: { children: string }) {
  return <p className="todo">[{children}]</p>;
}
