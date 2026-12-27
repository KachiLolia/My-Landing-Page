'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface PopupProps {
  title: string;
  pill?: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A window that opens over the desktop. Escape, the x and a click outside all close it. */
export function Popup({ title, pill, wide, onClose, children }: PopupProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Before the contents run their own effects: a game measures its size, which is 0 while the window is closed.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`popup win ${wide ? 'popup-wide' : ''}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="popup-inner">
        <div className="win-bar">
          <h2>{title}</h2>
          {pill && <span className="pill">{pill}</span>}
          <button type="button" className="win-x" aria-label={`Close ${title}`} onClick={onClose}>
            <svg width="12" height="12" viewBox="0 0 7 7" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M0 0h1v1h1v1h1v1h1V2h1V1h1V0h1v1H6v1H5v1H4v1h1v1h1v1h1v1H6V6H5V5H4V4H3v1H2v1H1v1H0V6h1V5h1V4h1V3H2V2H1V1H0z" />
            </svg>
          </button>
        </div>
        <div className="win-body popup-body">{children}</div>
      </div>
    </dialog>
  );
}
