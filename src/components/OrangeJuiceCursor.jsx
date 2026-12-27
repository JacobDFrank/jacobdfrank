import React, { useEffect, useRef, useState } from 'react';
import { buildJuiceDroplets } from '../utils/juiceBurstShadows';

/** Flying juice droplets on clicks, without replacing the native cursor. */
const OrangeJuiceCursor = () => {
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [burst, setBurst] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstDroplets, setBurstDroplets] = useState([]);
  const burstTimer = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    // Phones and tablets: no custom cursor (a tap would leave it parked on
    // the screen). Only for a real mouse or trackpad.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }

    setActive(true);
    document.body.classList.add('has-juice-cursor');

    // Touch on a hybrid device (touchscreen laptop) sends emulated mouse
    // events after a tap: hide the cursor and ignore those for a moment.
    let touchUntil = 0;
    const onPointer = (e) => {
      if (e.pointerType !== 'touch') return;
      touchUntil = performance.now() + 1000;
      setPos({ x: -100, y: -100 });
    };
    const fromTouch = () => performance.now() < touchUntil;

    const onDown = (e) => {
      if (e.button !== 0 || fromTouch()) return;
      setPos({ x: e.clientX, y: e.clientY });
      setBurstDroplets(buildJuiceDroplets(10));
      setBurstKey((k) => k + 1);
      setBurst(true);
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurst(false), 580);
    };

    window.addEventListener('pointerdown', onPointer, { capture: true, passive: true });
    window.addEventListener('mousedown', onDown);

    return () => {
      document.body.classList.remove('has-juice-cursor');
      window.removeEventListener('pointerdown', onPointer, { capture: true });
      window.removeEventListener('mousedown', onDown);
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      className="juice-cursor"
      style={{
        left: pos.x,
        top: pos.y,
      }}
      aria-hidden="true"
    >
      {burst && burstDroplets.map((drop, i) => (
        <span
          key={`${burstKey}-${i}`}
          className="juice-cursor__droplet"
          style={{
            '--tx': `${drop.tx}px`,
            '--ty': `${drop.ty}px`,
            '--drop-color': drop.color,
            '--drop-size': `${drop.size}px`,
          }}
        />
      ))}
    </div>
  );
};

export default OrangeJuiceCursor;
