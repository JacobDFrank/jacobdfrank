/**
 * OrangeEffects
 *
 * Zest: fast mouse movement sprays gold particles from the cursor.
 *
 * (The falling, throwable orange that used to live here was replaced by the
 * big spinning globe in the homepage hero; see OrangeGlobe.jsx.)
 */

import { useEffect } from 'react';

const startZest = () => {
  let lastX = 0, lastY = 0, lastTime = 0;

  const spawn = (x, y, vx, vy) => {
    const el = document.createElement('div');
    el.className = 'zest-particle';
    const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * Math.PI;
    const speed = 35 + Math.random() * 55;
    el.style.left = `${x}px`;
    el.style.top  = `${y}px`;
    el.style.setProperty('--vx', `${Math.cos(angle) * speed}px`);
    el.style.setProperty('--vy', `${Math.sin(angle) * speed}px`);
    const size = 3 + Math.random() * 4;
    el.style.width = el.style.height = `${size}px`;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove(), { once: true });
  };

  const onMove = (e) => {
    const now = performance.now();
    const dt  = now - lastTime || 16;
    const vx  = (e.clientX - lastX) / dt * 16;
    const vy  = (e.clientY - lastY) / dt * 16;
    const spd = Math.sqrt(vx * vx + vy * vy);
    if (spd > 5) {
      for (let i = 0; i < Math.min(Math.floor(spd / 8), 5); i++) spawn(e.clientX, e.clientY, vx, vy);
    }
    lastX = e.clientX; lastY = e.clientY; lastTime = now;
  };

  document.addEventListener('mousemove', onMove);
  return () => {
    document.removeEventListener('mousemove', onMove);
    document.querySelectorAll('.zest-particle').forEach(el => el.remove());
  };
};


const OrangeEffects = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    return startZest();
  }, []);

  return null;
};

export default OrangeEffects;
