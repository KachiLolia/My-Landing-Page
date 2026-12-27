'use client';

import { useEffect, useState } from 'react';
import { load, save } from '@/lib/browser';

type Theme = 'light' | 'dark';

export function ThemeSwitch() {
  // The knob is positioned by CSS, so it is right before this state is known.
  const [theme, setTheme] = useState<Theme>('light');

  function apply(next: Theme) {
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    // Follow the device until the visitor makes a choice.
    const device = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      if (!load('theme')) apply(device.matches ? 'dark' : 'light');
    };
    device.addEventListener('change', follow);
    return () => device.removeEventListener('change', follow);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    apply(next);
    save('theme', next);
  }

  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={theme === 'light'}
      aria-label="Light mode"
      onClick={toggle}
    >
      <span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          <path d="M5 1h3v1H7v1H6v4h1v1h1v1h4V8h1v3h-1v1h-1v1H5v-1H3v-1H2V9H1V5h1V3h1V2h2z" />
        </svg>
        <i className="knob" />
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          <path d="M5 4h4v1h1v4H9v1H5V9H4V5h1zM6 0h2v2H6zM6 12h2v2H6zM0 6h2v2H0zM12 6h2v2h-2zM2 2h2v2H2zM10 2h2v2h-2zM2 10h2v2H2zM10 10h2v2h-2z" />
        </svg>
      </span>
    </button>
  );
}
