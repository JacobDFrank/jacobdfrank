import React from 'react';
import Sticker from './Sticker';
import AboutLightbox from './AboutLightbox';
import CompostBin from './CompostBin';

// Fixed footer: contact links as oval fruit-label stickers.
const LINKS = [
  { label: 'Email', href: 'mailto:frankjacob42@gmail.com?Subject=Hey%27s%20There', color: 'green', tilt: -7 },
  { label: 'Resume', href: 'https://www.jacobdfrank.com/media/Jacob_Frank_Resume.pdf', color: 'red', tilt: 5, external: true },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jacobdfrank', color: 'yellow', tilt: -4, external: true },
  { label: 'Bluesky', href: 'https://bsky.app/profile/jacobfrank.bsky.social', color: 'white', tilt: 7, external: true },
];

const Footer = () => {
  const [aboutOpen, setAboutOpen] = React.useState(false);
  const closeAbout = React.useCallback(() => setAboutOpen(false), []);

  return (
    <>
      <footer className="site-footer">
        <nav className="site-footer__links" aria-label="Contact and social links">
          {/* Opens the About takeover (the rest of the about copy). */}
          <Sticker
            as="button"
            type="button"
            shape="oval"
            color="blue"
            tilt={-5}
            delay={0.32}
            className="site-footer__link"
            aria-haspopup="dialog"
            aria-expanded={aboutOpen}
            onClick={() => setAboutOpen(true)}
          >
            About
          </Sticker>
          {LINKS.map(({ label, href, color, tilt, external }, i) => (
            <Sticker
              key={label}
              as="a"
              shape="oval"
              color={color}
              tilt={tilt}
              delay={0.4 + i * 0.08}
              className="site-footer__link"
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {label}
            </Sticker>
          ))}
          {/* Appears while an orange is in hand; drop the orange in it. */}
          <CompostBin />
        </nav>
      </footer>
      <AboutLightbox open={aboutOpen} onClose={closeAbout} />
    </>
  );
};

export default Footer;
