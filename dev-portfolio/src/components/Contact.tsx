'use client';

import { useState } from 'react';
import { email, links } from '@/data/links';
import { Todo } from './Window';

export function Contact() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Copying was blocked. The address is on screen to select by hand.
    }
  }

  return (
    <>
      {email ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a href={`mailto:${email}`} className="inline-block select-all py-3 underline min-[1180px]:py-0">
            {/* on a narrow window it breaks before the @ */}
            {email.split('@')[0]}<wbr />@{email.split('@')[1]}
          </a>
          <button type="button" className="btn" onClick={copy}>{copied ? 'copied' : 'copy'}</button>
        </div>
      ) : (
        <Todo>your public email</Todo>
      )}
      <p>Based in Rivers State, Nigeria.</p>
      <ul className="links">
        {links.map(({ label, href, icon }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d={icon} />
              </svg>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
