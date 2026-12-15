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
 * `href`. Touch: drag or press and hold briefly to grab;
 * a quick tap tosses the orange up into the air. Tapping or clicking a
 * thrown orange tosses it again.
 *
 * Once an orange has been taken off its spot, a compost bin pops up in the
 * footer (Footer → CompostBin) and stays while any thrown orange is around.
 * Carry an orange toward it and the orange shrinks to fit the bin's opening;
 * let go over it and the orange is gobbled up. The two talk through window
 * events: orange:count, orange:over, orange:release.
 *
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
const TAP_MS = 260;        // a press shorter than this, that doesn't move…
const TAP_PX = 10;         // …more than this, is a tap: toss the orange
const PHONE = '(max-width: 650px)'; // $sm

const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

// A tap sends the orange up and a little to one side.
const tossVelocity = () => ({
  vx: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 4),
  vy: -(13 + Math.random() * 4), // rises ~220–340px: stays mostly on screen
});

// How many thrown oranges are on the page (the bin shows while any are).
let liveFlyers = 0;
const countFlyers = (delta) => {
  liveFlyers = Math.max(0, liveFlyers + delta);
  emit('orange:count', liveFlyers);
};

// The bin's opening: centre and width, in viewport px.
const binMouth = () => {
  const bin = document.querySelector('.compost-bin--shown');
  if (!bin) return null;
  const r = bin.getBoundingClientRect();
  // Body top spans 32 of the SVG's 48 units; its rim sits ~34% down.
  return { x: r.left + r.width / 2, y: r.top + r.height * 0.34, w: r.width * (32 / 48) };
};

// Is (x, y) over the footer's compost bin (with a little forgiveness)?
const overBin = (x, y) => {
  const bin = document.querySelector('.compost-bin--shown');
  if (!bin) return null;
  const r = bin.getBoundingClientRect();
  const pad = 22;
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad ? r : null;
};

const setCursor = (state) => {
  const b = document.body;
  b.classList.remove('orange-native-pointer', 'orange-native-grabbing');
  if (state === 'grab') b.classList.add('orange-native-pointer');
  if (state === 'grabbing') b.classList.add('orange-native-grabbing');
};

// Hand cursor, shared by every orange on the page: closed while any orange is
// held, open while the mouse is over any grabbable orange, else the normal
// cursor. Oranges report in by key, so one orange can't switch off another's.
const hovered = new Set();
let holdingCount = 0;
const updateCursor = () => setCursor(holdingCount ? 'grabbing' : hovered.size ? 'grab' : null);
const setHover = (key, on) => {
  if (on === hovered.has(key)) return;
  if (on) hovered.add(key); else hovered.delete(key);
  updateCursor();
};
const setHolding = (delta) => {
  holdingCount = Math.max(0, holdingCount + delta);
  updateCursor();
};

// Last mouse position, so a thrown orange can tell when it moves under a
// cursor that's standing still.
const mouse = { x: -1e4, y: -1e4 };
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX; mouse.y = e.clientY;
  }, { passive: true, capture: true });
  document.addEventListener('mouseleave', () => { mouse.x = -1e4; mouse.y = -1e4; });
}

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
const FlyingOrange = ({ data, decorations, onRemove }) => {
  const elRef = useRef(null);
  const artRef = useRef(null);

  useLayoutEffect(() => {
    const el = elRef.current;
    const art = artRef.current;
    if (!el || !art) return undefined;

    data.snap.className = 'grab-orange__snap';
    art.appendChild(data.snap);

    const W = data.rect.width;
    // Thrown size: ~112px across on desktop (¾ of the old 150px, so it never
    // looks half the size of a project card), ~150px on phones.
    const thrownPx = window.matchMedia(PHONE).matches ? 150 : 112;
    const shrink = data.shrink || Math.min(0.6, thrownPx / (W * SPHERE * 2));
    let target = shrink;     // size the scale spring heads for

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
    let gone = false;
    let wasOver = false;
    let press = null;        // { x, y, t } where this grab started
    let last = performance.now();

    const radius = () => W * SPHERE * s;

    // Open hand whenever the mouse is over this orange's sphere, including
    // when the orange rolls or falls under a cursor that isn't moving.
    const hoverKey = `flyer-${data.id}`;
    const checkHover = () => {
      if (gone) return;
      setHover(hoverKey, Math.hypot(mouse.x - cx, mouse.y - cy) <= radius());
    };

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
      sv += (target - s) * 0.18 * k;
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
        // No ceiling: a big throw can sail off the top and fall back in.
        if (cx >= vp.w - r) { cx = vp.w - r; vx = -Math.abs(vx) * BOUNCE_WALLS; }
        if (cx <= r) { cx = r; vx = Math.abs(vx) * BOUNCE_WALLS; }

        if (onFloor) {
          vx *= Math.pow(FLOOR_FRICTION, k);
          spinV = vx / r;                       // roll without slipping
        } else {
          spinV *= Math.pow(0.99, k);
        }
        angle += spinV * k;
        checkHover();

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
      const over = !!overBin(x, y);
      if (over !== wasOver) { wasOver = over; emit('orange:over', over); }

      // Nearing the bin: shrink toward the size of its opening.
      const mouth = binMouth();
      if (mouth) {
        const fit = mouth.w / (W * SPHERE * 2);
        const d = Math.hypot(x - mouth.x, y - mouth.y);
        const NEAR = 50;   // fully bin-sized within this distance…
        const FAR = 320;   // …starting to shrink from this far out
        const t = Math.min(1, Math.max(0, (FAR - d) / (FAR - NEAR)));
        const e = t * t * (3 - 2 * t); // smoothstep
        target = shrink + (Math.min(fit, shrink) - shrink) * e;
      }
    };

    // Into the compost bin: squash, dive in spinning, shrink to nothing.
    const compost = (bin) => {
      gone = true;
      cancelAnimationFrame(raf);
      setHover(hoverKey, false);
      const bx = bin.left + bin.width / 2;
      const by = bin.top + bin.height * 0.3;
      const at = (x, y, rot, sx, sy) =>
        `translate(${x - W / 2}px, ${y - W / 2}px) rotate(${rot}rad) scale(${sx}, ${sy})`;
      const anim = el.animate([
        { transform: at(cx, cy, angle, s, s), offset: 0 },
        { transform: at(cx, cy - 10, angle - 0.3, s * 1.2, s * 0.8), offset: 0.22 },
        { transform: at(bx, by - 26, angle + 1.2, s * 0.7, s * 0.95), offset: 0.55 },
        { transform: at(bx, by + 8, angle + 3, 0, 0), offset: 1 },
      ], { duration: 560, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' });
      anim.onfinish = () => onRemove(data.id);
    };

    const release = () => {
      if (!dragging) return;
      dragging = false;
      setHolding(-1);
      const lastPt = samples[samples.length - 1];
      const bin = lastPt && overBin(lastPt.x, lastPt.y);
      wasOver = false;
      target = shrink;       // out of hand: back to its thrown size
      emit('orange:release', { composted: !!bin });
      if (bin) { compost(bin); return; }
      checkHover();
      // A tap (not a drag): toss it.
      if (press && lastPt && performance.now() - press.t < TAP_MS
          && Math.hypot(lastPt.x - press.x, lastPt.y - press.y) < TAP_PX) {
        ({ vx, vy } = tossVelocity());
        spinV = vx / Math.max(radius(), 1) * 0.6;
        samples = [];
        return;
      }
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

    const onPointerMove = (e) => {
      if (dragging) moveTo(e.clientX, e.clientY);
      else if (e.pointerType === 'mouse') checkHover();
    };
    const onTouchMove = (e) => {
      if (!dragging || !e.touches[0]) return;
      e.preventDefault(); // hold the page still while carrying the orange
      moveTo(e.touches[0].clientX, e.touches[0].clientY);
    };

    const grab = (x, y) => {
      if (gone) return;
      dragging = true;
      vx = 0; vy = 0; spinV = 0;
      // Offset from centre, in unscaled units.
      offX = (x - cx) / s;
      offY = (y - cy) / s;
      press = { x, y, t: performance.now() };
      samples = [{ ...press }];
      squash = -0.08;
      setHolding(1);
      wake();
    };

    if (data.toss) {
      // Tapped off its spot: straight up into the air.
      ({ vx, vy } = data.toss);
      spinV = vx / (W * SPHERE * shrink) * 0.6;
    } else {
      // Start already in hand: this orange was just pulled off its spot.
      grab(data.pointer.x, data.pointer.y);
      press = null; // pulled off by a drag, so never a tap
      // The pointer is at the orange's original size; re-centre the offset.
      offX = data.pointer.x - cx;
      offY = data.pointer.y - cy;
    }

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
    const onResize = () => wake();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', release);
    window.addEventListener('touchcancel', release);
    window.addEventListener('resize', onResize);

    paint();
    raf = requestAnimationFrame(step);
    countFlyers(1);

    return () => {
      cancelAnimationFrame(raf);
      countFlyers(-1);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', release);
      window.removeEventListener('touchcancel', release);
      window.removeEventListener('resize', onResize);
      setHover(hoverKey, false);
      if (dragging) { setHolding(-1); emit('orange:release', { composted: false }); }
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
  phonePickupScale,        // on phones, scale of a picked-up orange (e.g. 0.5)
  regrowDelay = 4000,
  children,
  ...rest
}) => {
  const boxRef = useRef(null);
  const globeRef = useRef(null);
  const regrowTimer = useRef(0);
  const gestureCleanup = useRef(null);
  const nextId = useRef(0);
  const homeKey = useRef(`home-${Math.random().toString(36).slice(2)}`);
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
    const key = homeKey.current;
    return () => {
      clearTimeout(regrowTimer.current);
      if (gestureCleanup.current) gestureCleanup.current();
      setHover(key, false);
    };
  }, []);

  const removeFlyer = useCallback((id) => {
    setFlyers((list) => list.filter((f) => f.id !== id));
  }, []);

  const detach = useCallback((x, y, toss) => {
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
        shrink: phonePickupScale && window.matchMedia(PHONE).matches ? phonePickupScale : null,
        toss: toss ? tossVelocity() : null,
      },
    ]);
    setPresent(false);
    setReady(false);
    setHover(homeKey.current, false); // its spot is empty now
    setPressed(false);
    clearTimeout(regrowTimer.current);
    regrowTimer.current = setTimeout(() => {
      setGen((g) => g + 1);
      setPresent(true);
    }, regrowDelay);
    return true;
  }, [flyerClassName, regrowDelay, phonePickupScale]);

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
    if (!ready || e.touches.length !== 1) return;
    if (gestureCleanup.current) gestureCleanup.current();
    const t0 = e.touches[0];
    let x = t0.clientX;
    let y = t0.clientY;
    const sx = x;
    const sy = y;
    setPressed(true);
    const move = (ev) => {
      const t = ev.touches[0];
      if (!t) return;
      ev.preventDefault();
      x = t.clientX; y = t.clientY;
      if (Math.hypot(x - sx, y - sy) < TAP_PX) return;
      cleanup();
      detach(x, y);
    };
    // A quick tap: toss it. preventDefault stops the tap from also
    // following the link (the project-page orange is a link home).
    const end = (ev) => {
      cleanup();
      if (ev.type === 'touchend') {
        ev.preventDefault();
        detach(x, y, true);
      }
    };
    const timer = setTimeout(() => {
      cleanup();
      detach(x, y);
    }, HOLD_MS);
    const cleanup = () => {
      clearTimeout(timer);
      setPressed(false);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('touchcancel', end);
      gestureCleanup.current = null;
    };
    gestureCleanup.current = cleanup;
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end, { passive: false });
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
              // The first orange, sitting in its spot: "Throw me" shakes.
              // Once one has been taken and regrown, it has made its point.
              canGrab && ready && !pressed && gen === 0 ? 'grab-orange__body--idle' : '',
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
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(homeKey.current, true); }}
                onPointerLeave={() => setHover(homeKey.current, false)}
              />
            )}
          </div>
        )}
      </Tag>
      {mounted && ReactDOM.createPortal(
        flyers.map((f) => (
          <FlyingOrange key={f.id} data={f} decorations={children} onRemove={removeFlyer} />
        )),
        document.body
      )}
    </>
  );
};

export default GrabbableOrange;
