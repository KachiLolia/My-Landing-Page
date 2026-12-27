'use client';

import { useEffect, useState } from 'react';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function formatNow() {
  const now = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${DAYS[now.getDay()]} ${two(now.getHours())}:${two(now.getMinutes())}`;
}

export function StatusBar({ count, active }: { count: number; active: number }) {
  // Empty until the browser takes over: the build machine's time would be wrong.
  const [clock, setClock] = useState('');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setClock(formatNow());
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return (
    <footer className="status">
      <span>lolia.os</span>
      <span className="hidden sm:inline" aria-hidden="true">file</span>
      <span className="hidden sm:inline" aria-hidden="true">view</span>
      <span className="dots" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={i} data-on={i === active} />
        ))}
      </span>
      <span className="online">online</span>
      <span className="min-w-[78px] text-right">{clock}</span>
    </footer>
  );
}
