import React from 'react';
import Sticker from './Sticker';

/**
 * The stickers stuck onto the orange (homepage hero and project header).
 * Positions are % of the orange's box and sizes are em, so set the box's
 * font-size to 4% of its width and they fit any orange
 * (see _orange-stickers.scss).
 */
const OrangeStickers = () => (
  <>
    <Sticker shape="oval" color="green" tilt={-14} delay={1.1} className="orange-sticker orange-sticker--oval" aria-hidden="true">
      Made in<br />Brooklyn
    </Sticker>
    <Sticker shape="star" color="yellow" tilt={10} delay={1.3} className="orange-sticker orange-sticker--star" aria-hidden="true">
      Hi!
    </Sticker>
    <Sticker
      shape="circle"
      color="red"
      tilt={0}
      delay={1.5}
      ring="DESIGNER • PROTOTYPER • ENGINEER • "
      className="orange-sticker orange-sticker--circle"
      aria-hidden="true"
    >
      JF
    </Sticker>
    <Sticker shape="oval" color="blue" tilt={8} delay={1.7} className="orange-sticker orange-sticker--throw" aria-hidden="true">
      Throw me
    </Sticker>
  </>
);

export default OrangeStickers;
