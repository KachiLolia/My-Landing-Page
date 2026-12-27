'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameDesk } from '@/desktops/GameDesk';
import { HomeDesk } from '@/desktops/HomeDesk';
import { OfficeDesk } from '@/desktops/OfficeDesk';
import { ProjectsDesk } from '@/desktops/ProjectsDesk';
import { prefersReducedMotion } from '@/lib/browser';
import { StatusBar } from './StatusBar';
import { ThemeSwitch } from './ThemeSwitch';

const DESKS = [
  { id: 'home', label: 'home', Desk: HomeDesk },
  { id: 'projects', label: 'projects', Desk: ProjectsDesk },
  { id: 'how-i-build', label: 'how i build', Desk: OfficeDesk },
  { id: 'game', label: 'game', Desk: GameDesk },
];

/** Anything after a "?" belongs to the desktop itself, such as a cake sent to someone. */
const fromHash = () => {
  const [hash] = window.location.hash.split('?');
  return Math.max(0, DESKS.findIndex(({ id }) => `#${id}` === hash));
};

/** The whole screen: tabs, four desktops side by side, status bar. Tabs slide, phones swipe. */
export function Desktops() {
  const track = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  // Set while a tab click is sliding, so passing other desktops does not count as arriving.
  const sliding = useRef(false);
  const [active, setActive] = useState(0);

  const activate = useCallback((index: number) => {
    activeRef.current = index;
    setActive(index);
  }, []);

  const slideTo = useCallback(
    (index: number, smooth = true) => {
      const el = track.current;
      activate(index);
      if (!el) return;
      sliding.current = Math.abs(el.scrollLeft - index * el.clientWidth) > 2;
      el.scrollTo({
        left: index * el.clientWidth,
        behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'instant',
      });
    },
    [activate],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    slideTo(fromHash(), false);

    // A swipe has settled: note which desktop it landed on.
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const index = Math.round(el.scrollLeft / el.clientWidth);
        if (index === activeRef.current) sliding.current = false;
        if (index === activeRef.current || sliding.current) return;
        activate(index);
        window.history.replaceState(null, '', `#${DESKS[index].id}`);
      }, 120);
    };
    // The visitor took over with a finger or trackpad.
    const onGrab = () => {
      sliding.current = false;
    };
    const onHash = () => slideTo(fromHash());
    const resize = new ResizeObserver(() => slideTo(activeRef.current, false));

    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointerdown', onGrab);
    el.addEventListener('wheel', onGrab, { passive: true });
    window.addEventListener('hashchange', onHash);
    resize.observe(el);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', onGrab);
      el.removeEventListener('wheel', onGrab);
      window.removeEventListener('hashchange', onHash);
      resize.disconnect();
    };
  }, [activate, slideTo]);

  // Keep keyboard focus out of desktops that are off screen.
  useEffect(() => {
    track.current?.querySelectorAll<HTMLElement>(':scope > .desk').forEach((desk, i) => {
      desk.inert = i !== active;
    });
  }, [active]);

  return (
    <div className="os" data-desk={DESKS[active].id}>
      <header className="nav">
        <nav className="tabs" aria-label="Desktops">
          {DESKS.map(({ id, label }, i) => (
            <a
              key={id}
              href={`#${id}`}
              className="tab"
              aria-current={active === i ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, '', `#${id}`);
                slideTo(i);
              }}
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <ThemeSwitch />
      </header>
      <main ref={track} className="track">
        {DESKS.map(({ id, Desk }, i) => (
          <Desk key={id} active={active === i} />
        ))}
      </main>
      <StatusBar count={DESKS.length} active={active} />
    </div>
  );
}
