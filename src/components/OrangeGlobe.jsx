/**
 * OrangeGlobe — the 3-D orange (Three.js + /orange.glb).
 *
 *   spin      true: turns slowly on a tilted axis (project page header).
 *             false: holds a still pose (homepage — the stickers are "stuck"
 *             onto the visible face, so it mustn't turn).
 *   onReady   called once the model has rendered.
 *   ref       exposes snapshot(): a 2-D canvas copy of the current frame,
 *             used by GrabbableOrange to fling the orange without opening
 *             another WebGL context.
 *
 * Three.js and the model load once per page and are shared by every orange
 * (regrown oranges appear instantly). Sized by its container, capped at 2x
 * DPR. Renders only while on screen and the tab is visible; renders on
 * demand when not spinning. prefers-reduced-motion: no spin.
 */

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// ── Shared assets ────────────────────────────────────────────────────────────
let assetsPromise = null;
const loadAssets = () => {
  if (assetsPromise) return assetsPromise;
  assetsPromise = (async () => {
    const [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('three/examples/jsm/loaders/DRACOLoader.js'),
    ]);
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    let model;
    try {
      const gltf = await loader.loadAsync('/orange.glb');
      model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 2.0 / Math.max(size.x, size.y, size.z); // radius ≈ 1
      model.scale.setScalar(scale);
      model.position.copy(center.multiplyScalar(-scale));
      model.traverse((child) => {
        if (!child.isMesh) return;
        (Array.isArray(child.material) ? child.material : [child.material]).forEach((mat) => {
          if (!mat) return;
          mat.color.set(0xffffff);
          mat.transparent = false;
          mat.opacity = 1;
          mat.alphaTest = 0;
          mat.depthWrite = true;
          mat.side = THREE.FrontSide;
          if ('transmission' in mat) mat.transmission = 0;
          if ('thickness' in mat) mat.thickness = 0;
          mat.needsUpdate = true;
        });
      });
    } catch (e) {
      model = new THREE.Mesh(
        new THREE.SphereGeometry(1, 48, 48),
        new THREE.MeshStandardMaterial({ color: '#ff8c42', roughness: 0.8 })
      );
    }
    draco.dispose();
    return { THREE, model };
  })();
  return assetsPromise;
};

// Still pose for the homepage: stem up and slightly toward the viewer.
const STILL_Y = 0.9;
// Forward tilt (radians): enough to see the stem from the front.
const TILT_X = 0.78;

const OrangeGlobe = forwardRef(({ spin = false, onReady }, ref) => {
  const mountRef = useRef(null);
  const apiRef = useRef({ snapshot: () => null });
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useImperativeHandle(ref, () => ({ snapshot: () => apiRef.current.snapshot() }), []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let cleanup = null;
    let cancelled = false;

    (async () => {
      const { THREE, model } = await loadAssets();
      const mount = mountRef.current;
      if (cancelled || !mount) return;

      const W = mount.clientWidth || 1;
      const H = mount.clientHeight || 1;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
      camera.position.z = 4.5;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.28; // a touch brighter
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xfff0e0, 1.4));
      const key = new THREE.DirectionalLight(0xfff8e8, 2.8);
      key.position.set(2.5, 3, 2.0);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffe0a0, 0.7);
      fill.position.set(-2, 0.5, 1.5);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0x3355dd, 0.6);
      rim.position.set(-1.5, -1, -3);
      scene.add(rim);

      const axis = new THREE.Group();
      // Tipped toward the viewer so the green stem on top shows.
      axis.rotation.set(TILT_X, 0, 0.08);
      scene.add(axis);
      const globe = new THREE.Group();
      globe.rotation.y = STILL_Y;
      globe.add(model.clone(true));
      axis.add(globe);

      const render = () => renderer.render(scene, camera);

      apiRef.current.snapshot = () => {
        // Copy right after a render, before the browser clears the buffer.
        render();
        const src = renderer.domElement;
        const c = document.createElement('canvas');
        c.width = src.width;
        c.height = src.height;
        c.getContext('2d').drawImage(src, 0, 0);
        return c;
      };

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldSpin = spin && !reduceMotion;
      let animating = false;
      let rafId = 0;
      let last = performance.now();

      const frame = (now) => {
        rafId = requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        globe.rotation.y += dt * 0.45;
        render();
      };
      const start = () => {
        if (!shouldSpin || animating || document.hidden) return;
        animating = true;
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      };
      const stop = () => {
        animating = false;
        cancelAnimationFrame(rafId);
      };
      let onScreen = true;
      const sync = () => (onScreen && !document.hidden ? start() : stop());
      const io = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      });
      io.observe(mount);
      document.addEventListener('visibilitychange', sync);

      const ro = new ResizeObserver(() => {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (!animating) render();
      });
      ro.observe(mount);

      render();
      start();
      if (onReadyRef.current) onReadyRef.current();

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', sync);
        apiRef.current.snapshot = () => null;
        renderer.dispose();
        renderer.forceContextLoss();
        if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      };
    })();

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, [spin]);

  return <div ref={mountRef} className="orange-globe" aria-hidden="true" />;
});

OrangeGlobe.displayName = 'OrangeGlobe';

export default OrangeGlobe;
