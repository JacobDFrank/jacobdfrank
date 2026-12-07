/**
 * CompostBin — pops up at the end of the footer once an orange has been
 * taken off its spot, and stays while any thrown orange is on the page.
 * Hover an orange over it and the lid flips open; let go and the bin gobbles
 * it (GrabbableOrange does the orange's dive and talks to this through window
 * events: orange:count, orange:over, orange:release).
 */

import React, { useEffect, useRef, useState } from 'react';

const CompostBin = () => {
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [munchKey, setMunchKey] = useState(0);
  const hideTimer = useRef(0);
  const munchUntil = useRef(0);

  useEffect(() => {
    // Shown while any thrown orange exists; after the last one is eaten,
    // stay up for the gulp, then duck away.
    const onCount = (e) => {
      clearTimeout(hideTimer.current);
      if (e.detail > 0) { setShown(true); return; }
      const wait = Math.max(0, munchUntil.current - performance.now());
      hideTimer.current = setTimeout(() => setShown(false), wait + 150);
    };
    const onOver = (e) => setOpen(!!e.detail);
    const onRelease = (e) => {
      setOpen(false);
      if (e.detail && e.detail.composted) {
        setMunchKey((k) => k + 1);
        munchUntil.current = performance.now() + 1300;
      }
    };
    window.addEventListener('orange:count', onCount);
    window.addEventListener('orange:over', onOver);
    window.addEventListener('orange:release', onRelease);
    return () => {
      window.removeEventListener('orange:count', onCount);
      window.removeEventListener('orange:over', onOver);
      window.removeEventListener('orange:release', onRelease);
      clearTimeout(hideTimer.current);
    };
  }, []);

  return (
    <span
      className={[
        'compost-bin',
        shown && 'compost-bin--shown',
        open && 'compost-bin--open',
      ].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {/* Re-keyed on each gulp so the munch animation replays. */}
      <span key={munchKey} className={`compost-bin__art${munchKey ? ' compost-bin__art--munch' : ''}`}>
        <svg viewBox="0 0 48 58" width="100%" height="100%">
          {/* Body */}
          <path
            className="compost-bin__body"
            d="M8 20 H40 L36.8 52.6 Q36.5 55 34 55 H14 Q11.5 55 11.2 52.6 Z"
          />
          <path className="compost-bin__rib" d="M17 25 L18 49 M24 25 V49 M31 25 L30 49" />
          {/* Leaf badge */}
          <path
            className="compost-bin__leaf"
            d="M18.5 41 C18 32 24 28.5 30.5 29 C31 36 27 41.5 18.5 41 Z"
          />
          <path className="compost-bin__vein" d="M19.5 40 C22.5 36.5 25.5 34 28.5 31.5" />
          {/* Lid: flips open on its left hinge */}
          <g className="compost-bin__lid">
            <rect x="5" y="13" width="38" height="7" rx="3" />
            <rect x="19" y="8.5" width="10" height="5.5" rx="2" />
          </g>
        </svg>
        {/* Little leaves that puff out on a gulp */}
        <span className="compost-bin__puff compost-bin__puff--1" />
        <span className="compost-bin__puff compost-bin__puff--2" />
        <span className="compost-bin__puff compost-bin__puff--3" />
      </span>
    </span>
  );
};

export default CompostBin;
