/**
 * Sticker
 *
 * Fruit-label style stickers: white die-cut edge, flat colour, slight tilt.
 *
 *   shape  'oval'   — produce label (e.g. footer links)
 *          'circle' — round label; optional `ring` text runs around the edge
 *                     and slowly rotates
 *          'star'   — starburst; content sits in the middle
 *   color  'green' | 'red' | 'yellow' | 'white' | 'blue' (the site's five sticker colours)
 *   tilt   degrees of rotation (default -6)
 *   delay  seconds before the pop-in animation (default 0)
 *   as     element/component to render (default 'span'; e.g. 'a', Link)
 *
 * Pop-in and hover "peel" animate only transform-type properties (scale,
 * rotate, translate), so they run on the compositor. Motion is disabled
 * under prefers-reduced-motion (see _stickers.scss).
 */

import React from 'react';
import PropTypes from 'prop-types';

// Starburst outline as SVG polygon points, in a 100×100 box.
const starPoints = (spikes = 14, outer = 50, inner = 41) => {
  const pts = [];
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / spikes - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
};
const STAR = starPoints();

const Sticker = ({
  shape = 'oval',
  color = 'green',
  tilt = -6,
  delay = 0,
  ring,
  as: Tag = 'span',
  className = '',
  style,
  children,
  ...rest
}) => {
  // useId keeps the textPath id stable between SSR and hydration.
  const ringPathId = `sticker-ring-${React.useId().replace(/:/g, '')}`;

  return (
    <Tag
      className={`sticker sticker--${shape} sticker--${color} ${className}`.trim()}
      style={{ '--tilt': `${tilt}deg`, '--delay': `${delay}s`, ...style }}
      {...rest}
    >
      {shape === 'star' && (
        <svg className="sticker__shape" viewBox="-4 -4 108 108" aria-hidden="true">
          <polygon className="sticker__edge" points={STAR} />
          <polygon className="sticker__fill" points={STAR} />
        </svg>
      )}
      {shape === 'circle' && ring && (
        <svg className="sticker__ring" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path id={ringPathId} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
          </defs>
          <text>
            {/* textLength stretches the ring text to exactly one lap (2πr ≈ 232). */}
            <textPath href={`#${ringPathId}`} startOffset="0" textLength="231" lengthAdjust="spacing">{ring}</textPath>
          </text>
        </svg>
      )}
      <span className="sticker__content">{children}</span>
    </Tag>
  );
};

Sticker.propTypes = {
  shape: PropTypes.oneOf(['oval', 'circle', 'star']),
  color: PropTypes.oneOf(['green', 'red', 'yellow', 'white', 'blue']),
  tilt: PropTypes.number,
  delay: PropTypes.number,
  ring: PropTypes.string,
  as: PropTypes.elementType,
  className: PropTypes.string,
  style: PropTypes.object,
  children: PropTypes.node,
};

export default Sticker;

/**
 * useStickerReveal — call once per page (Layout does). Adds html.stickers-js
 * and pops each .sticker in (adds .sticker--in) as it scrolls into view.
 * One shared IntersectionObserver; each sticker is unobserved after it pops.
 */
export const useStickerReveal = () => {
  React.useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return undefined;
    const root = document.documentElement;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('sticker--in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    const observeAll = () => {
      document.querySelectorAll('.sticker:not(.sticker--in)').forEach((el) => {
        // Fixed-to-bottom stickers sit inside the observer's bottom margin and
        // would never fire; pop them straight away.
        if (el.closest('.site-footer')) el.classList.add('sticker--in');
        else io.observe(el);
      });
    };
    observeAll();
    root.classList.add('stickers-js');

    // Catch stickers that mount later (e.g. lazily rendered sections).
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
};
