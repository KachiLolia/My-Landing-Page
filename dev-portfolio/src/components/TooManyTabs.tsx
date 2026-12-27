'use client';

import { useState } from 'react';

const LINES = [
  'too many tabs open.',
  'closing one opened two more.',
  'they are multiplying.',
  'one of them is playing music.',
  'fine. they live here now.',
];

/** A joke error box: every try at closing a tab opens more. */
export function TooManyTabs() {
  const [tries, setTries] = useState(0);
  const settled = tries >= LINES.length - 1;

  return (
    <>
      <div className="mini-tabs" aria-hidden="true">
        {Array.from({ length: 4 + tries * 2 }, (_, i) => <i key={i} />)}
      </div>
      <p role="status">{LINES[tries]}</p>
      <button type="button" className="btn" onClick={() => setTries(settled ? 0 : tries + 1)}>
        {settled ? 'restart' : 'close one'}
      </button>
    </>
  );
}
