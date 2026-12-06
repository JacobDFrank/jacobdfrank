/**
 * GrabbableOrange — an orange you can pick up, fling, and that grows back.
 *
 *   - Hover: open-hand cursor. Press and drag: the orange lifts off its spot,
 *     shrinks with a springy squish, and follows the pointer (closed hand).
 *   - Let go or fling: it falls with gravity, bounces off the walls, rolls
 *     and comes to rest on top of the footer. You can grab it again.
 *   - 4 seconds after an orange is taken, a new one grows back in its place.
 *
 * Physics constants and the throw-velocity sampling come from the site's
 * original drifting orange.
 *
 * The flying orange is a 2-D snapshot of the 3-D one (OrangeGlobe.snapshot)
 * plus a copy of its decorations (the stickers), so flinging any number of
 * oranges never opens extra WebGL contexts. Rolling is a 2-D rotation, which
 * for a sphere looks the same as turning it.
 *
 * Mouse/pen: a 3px drag starts the grab, so a plain click still follows
 * `href`. Touch: press and hold briefly to grab, so swiping still scrolls.
 * prefers-reduced-motion: the orange stays put.
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import OrangeGlobe from './OrangeGlobe';

// Physics (per 16ms frame) — from the original drifting orange.
const GRAVITY        = 0.38;
const BOUNCE_WALLS   = 0.60;
const BOUNCE_FLOOR   = 0.50;
const AIR_DRAG       = 0.992;
const FLOOR_FRICTION = 0.88;
const STOP_VEL       = 0.6;
const MAX_THROW      = 28;

const SPHERE = 0.415;      // visible sphere radius as a fraction of the box
const GRAB_PX = 3;         // mouse drag distance that starts a grab
const HOLD_MS = 170;       // touch press-and-hold before a grab
const MAX_FLYERS = 6;      // oldest thrown orange is cleared past this

const setCursor = (state) => {
  const b = document.body;
  b.classList.remove('orange-native-pointer', 'orange-native-grabbing');
  if (state === 'grab') b.classList.add('orange-native-pointer');
  if (state === 'grabbing') b.classList.add('orange-native-grabbing');
};

// Visible-viewport probe: window.innerHeight is unreliable on iOS.
const viewport = () => {
  let probe = document.getElementById('orange-viewport-probe');
  if (!probe) {
    probe = document.createElement('div');
    probe.id = 'orange-viewport-probe';
    probe.setAttribute('aria-hidden', 'true');
    Object.assign(probe.style, {
      position: 'fixed', inset: '0', visibility: 'hidden', pointerEvents: 'none', zIndex: '-1',
    });
    document.body.appendChild(probe);
  }
  const r = probe.getBoundingClientRect();
  return { w: r.width || window.innerWidth, h: r.height || window.innerHeight };
};

// Oranges come to rest on top of the fixed footer.
const floorY = () => {
  const footer = document.querySelector('.site-footer');
  const vp = viewport();
  return footer ? Math.min(vp.h, footer.getBoundingClientRect().top) : vp.h;
};

// ── A thrown orange ──────────────────────────────────────────────────────────
const FlyingOrange = ({ data, decorations, onGrabStart }) => {
  const elRef = useRef(null);
  const artRef = useRef(null);

  useLayoutEffect(() => {
    const el = elRef.current;
    const art = artRef.current;
    if (!el || !art) return undefined;

    data.snap.className = 'grab-orange__snap';
    art.appendChild(data.snap);

    const W = data.rect.width;
    const shrink = Math.min(0.8, 150 / (W * SPHERE * 2));

    // State: centre position, velocity, scale spring, squash, roll.
    let cx = data.rect.left + W / 2;
    let cy = data.rect.top + W / 2;
    let vx = 0;
    let vy = 0;
    let s = 1;
    let sv = -0.06;          // a little kick so the shrink overshoots (squish)
    let squash = 0.12;
    let angle = 0;
    let spinV = 0;
    let dragging = false;
    let offX = 0;
    let offY = 0;
    let samples = [];
    let raf = 0;
    let sleeping = false;
    let last = performance.now();

    const radius = () => W * SPHERE * s;

    const paint = () => {
      const sx = s * (1 + squash);
      const sy = s * (1 - squash);
      el.style.transform =
        `translate(${cx - W / 2}px, ${cy - W / 2}px) rotate(${angle}rad) scale(${sx}, ${sy})`;
    };

    const step = (now) => {
      raf = requestAnimationFrame(step);
      const k = Math.min((now - last) / 16.67, 3);
      last = now;

      // Scale spring toward the shrunk size (underdamped = cute wobble).
      sv += (shrink - s) * 0.18 * k;
      sv *= Math.pow(0.78, k);
      s += sv * k;
      squash *= Math.pow(0.82, k);

      if (!dragging) {
        vy += GRAVITY * k;
        vx *= Math.pow(AIR_DRAG, k);
        vy *= Math.pow(AIR_DRAG, k);
        cx += vx * k;
        cy += vy * k;

        const r = radius();
        const vp = viewport();
        const floor = floorY() - r;
        let onFloor = false;
        if (cy >= floor) {
          if (vy > 2) squash = Math.min(0.22, vy * 0.012); // land with a squish
          cy = floor;
          vy = -Math.abs(vy) * BOUNCE_FLOOR;
          if (Math.abs(vy) < STOP_VEL) vy = 0;
          onFloor = true;
        }
        if (cy <= r) { cy = r; vy = Math.abs(vy) * BOUNCE_WALLS; }
        if (cx >= vp.w - r) { cx = vp.w - r; vx = -Math.abs(vx) * BOUNCE_WALLS; }
        if (cx <= r) { cx = r; vx = Math.abs(vx) * BOUNCE_WALLS; }

        if (onFloor) {
          vx *= Math.pow(FLOOR_FRICTION, k);
          spinV = vx / r;                       // roll without slipping
        } else {
          spinV *= Math.pow(0.99, k);
        }
        angle += spinV * k;

        // Sleep once it's resting and the spring has settled.
        if (onFloor && vy === 0 && Math.abs(vx) < 0.05 && Math.abs(sv) < 0.0005 && squash < 0.002) {
          sleeping = true;
          cancelAnimationFrame(raf);
        }
      }
      paint();
    };

    const wake = () => {
      if (!sleeping) return;
      sleeping = false;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    // ── Dragging ───────────────────────────────────────────────────────────
    const moveTo = (x, y) => {
      const t = performance.now();
      samples.push({ x, y, t });
      if (samples.length > 6) samples.shift();
      // Keep the grab point under the pointer as the orange shrinks.
      cx = x - offX * s;
      cy = y - offY * s;
    };

    const release = () => {
      if (!dragging) return;
      dragging = false;
      setCursor(el.matches(':hover') ? 'grab' : null);
      if (samples.length >= 2) {
        const a = samples[samples.length - 2];
        const b = samples[samples.length - 1];
        const dt = (b.t - a.t) || 16;
        vx = ((b.x - a.x) / dt) * 16;
        vy = ((b.y - a.y) / dt) * 16;
        const spd = Math.hypot(vx, vy);
        if (spd > MAX_THROW) { vx = (vx / spd) * MAX_THROW; vy = (vy / spd) * MAX_THROW; }
        spinV = vx / Math.max(radius(), 1) * 0.6;
      }
      samples = [];
    };

    const onPointerMove = (e) => { if (dragging) moveTo(e.clientX, e.clientY); };
    const onTouchMove = (e) => {
      if (!dragging || !e.touches[0]) return;
      e.preventDefault(); // hold the page still while carrying the orange
      moveTo(e.touches[0].clientX, e.touches[0].clientY);
    };

    const grab = (x, y) => {
      dragging = true;
      vx = 0; vy = 0; spinV = 0;
      // Offset from centre, in unscaled units.
      offX = (x - cx) / s;
      offY = (y - cy) / s;
      samples = [{ x, y, t: performance.now() }];
      squash = -0.08;
      setCursor('grabbing');
      onGrabStart();
      wake();
    };

    // Start already in hand: this orange was just pulled off its spot.
    grab(data.pointer.x, data.pointer.y);
    // The pointer is at the orange's original size; re-centre the offset.
    offX = data.pointer.x - cx;
    offY = data.pointer.y - cy;

    const onDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      e.preventDefault();
      grab(e.clientX, e.clientY);
    };
    const onTouchStart = (e) => {
      const t = e.touches[0];
      if (!t) return;
      grab(t.clientX, t.clientY);
    };
    const onEnter = () => { if (!dragging) setCursor('grab'); };
    const onLeave = () => { if (!dragging) setCursor(null); };
    const onResize = () => wake();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', release);
    window.addEventListener('touchcancel', release);
    window.addEventListener('resize', onResize);

    paint();
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', release);
      window.removeEventListener('touchcancel', release);
      window.removeEventListener('resize', onResize);
      if (dragging) setCursor(null);
    };
    // data is fixed for the life of a flyer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={elRef}
      className={`grab-orange grab-orange--flying ${data.className || ''}`.trim()}
      style={{ width: data.rect.width, height: data.rect.width, fontSize: data.fontSize }}
      aria-hidden="true"
    >
      <div ref={artRef} className="grab-orange__art" />
      <div className="grab-orange__decor">{decorations}</div>
    </div>
  );
};

// ── The orange in its spot ───────────────────────────────────────────────────
const GrabbableOrange = ({
  as: Tag = 'div',
  className = '',
  flyerClassName = '',
  spin = false,
  pulse = true,
  regrowDelay = 4000,
  children,
  ...rest
}) => {
  const boxRef = useRef(null);
  const globeRef = useRef(null);
  const regrowTimer = useRef(0);
  const nextId = useRef(0);
  const [gen, setGen] = useState(0);
  const [present, setPresent] = useState(true);
  const [ready, setReady] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [flyers, setFlyers] = useState([]);
  const [canGrab, setCanGrab] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCanGrab(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => clearTimeout(regrowTimer.current);
  }, []);

  const detach = useCallback((x, y) => {
    const snap = globeRef.current && globeRef.current.snapshot();
    const box = boxRef.current;
    if (!snap || !box) return false;
    const r = box.getBoundingClientRect();
    const id = (nextId.current += 1);
    setFlyers((list) => [
      ...list.slice(-(MAX_FLYERS - 1)),
      {
        id,
        snap,
        rect: { left: r.left, top: r.top, width: r.width },
        pointer: { x, y },
        fontSize: window.getComputedStyle(box).fontSize,
        className: flyerClassName,
      },
    ]);
    setPresent(false);
    setReady(false);
    setPressed(false);
    clearTimeout(regrowTimer.current);
    regrowTimer.current = setTimeout(() => {
      setGen((g) => g + 1);
      setPresent(true);
    }, regrowDelay);
    return true;
  }, [flyerClassName, regrowDelay]);

  // Grab gesture on the orange in its spot.
  const onPointerDown = (e) => {
    if (!ready || e.pointerType === 'touch' || e.button !== 0) return;
    const sx = e.clientX;
    const sy = e.clientY;
    setPressed(true);
    const move = (ev) => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < GRAB_PX) return;
      cleanup();
      detach(ev.clientX, ev.clientY);
    };
    const up = () => { cleanup(); setPressed(false); };
    const cleanup = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const onTouchStart = (e) => {
    if (!ready || !e.touches[0]) return;
    const t0 = e.touches[0];
    let x = t0.clientX;
    let y = t0.clientY;
    const sx = x;
    const sy = y;
    const move = (ev) => {
      const t = ev.touches[0];
      if (!t) return;
      x = t.clientX; y = t.clientY;
      if (Math.hypot(x - sx, y - sy) > 8) cleanup(); // it's a scroll
    };
    const end = () => cleanup();
    const timer = setTimeout(() => {
      cleanup();
      detach(x, y);
    }, HOLD_MS);
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('touchcancel', end);
    };
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', end);
    window.addEventListener('touchcancel', end);
  };

  return (
    <>
      <Tag
        ref={boxRef}
        className={`grab-orange ${className}`.trim()}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        {...rest}
      >
        {present && (
          <div
            key={gen}
            className={[
              'grab-orange__body',
              gen > 0 ? 'grab-orange__body--grow' : '',
              pressed ? 'grab-orange__body--pressed' : '',
              // Sitting in its spot, ready to grab: stickers may nudge.
              canGrab && ready && !pressed ? 'grab-orange__body--idle' : '',
            ].filter(Boolean).join(' ')}
          >
            {pulse && canGrab && ready && (
              // Game-style "pick me up" glow behind the orange in its spot.
              <span className="grab-orange__pulse" aria-hidden="true">
                <span className="grab-orange__pulse-ring" />
              </span>
            )}
            <OrangeGlobe ref={globeRef} spin={spin} onReady={() => setReady(true)} />
            {children}
            {canGrab && (
              <span
                className="grab-orange__hit"
                aria-hidden="true"
                onPointerDown={onPointerDown}
                onTouchStart={onTouchStart}
                onPointerEnter={() => setCursor('grab')}
                onPointerLeave={() => { if (!document.body.classList.contains('orange-native-grabbing')) setCursor(null); }}
              />
            )}
          </div>
        )}
      </Tag>
      {mounted && ReactDOM.createPortal(
        flyers.map((f) => (
          <FlyingOrange key={f.id} data={f} decorations={children} onGrabStart={() => {}} />
        )),
        document.body
      )}
    </>
  );
};

export default GrabbableOrange;
