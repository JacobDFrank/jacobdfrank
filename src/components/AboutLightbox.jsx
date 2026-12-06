import React from 'react';
import ReactDOM from 'react-dom';
import { useStaticQuery, graphql } from 'gatsby';

/**
 * About takeover: a full-page frosted lightbox with a photo and the rest of the
 * about copy (everything after the first paragraph of `about1`, plus
 * `about2`). Opened from the footer's About sticker on every page.
 *
 * Portaled to <body>: the footer has a backdrop-filter, which would otherwise
 * become the containing block for this position: fixed overlay.
 */

const ABOUT_QUERY = graphql`
  query AboutLightboxQuery {
    allMarkdownRemark(filter: { fileAbsolutePath: { regex: "/content/" } }) {
      edges {
        node {
          frontmatter {
            about1
            about2
          }
        }
      }
    }
  }
`;

// `about1` holds two paragraphs separated by <br><br>. The hero shows the
// first; the lightbox gets the rest.
const PARA_BREAK = /<br\s*\/?>\s*<br\s*\/?>/i;
export const splitAbout = (html = '') => {
  const [first, ...rest] = html.split(PARA_BREAK);
  return { first: first.trim(), rest: rest.join('<br><br>').trim() };
};

// `about2` is a folded YAML string; paragraph breaks come through as newlines.
const toParagraphs = (html = '') =>
  html.split(/\n+/).map((p) => p.trim()).filter(Boolean);

const AboutLightbox = ({ open, onClose }) => {
  const data = useStaticQuery(ABOUT_QUERY);
  const fm = data.allMarkdownRemark.edges[0]?.node.frontmatter || {};
  const { rest } = splitAbout(fm.about1);
  const paragraphs = [...(rest ? [rest] : []), ...toParagraphs(fm.about2)];

  const [mounted, setMounted] = React.useState(false);
  // Keep it in the DOM briefly after closing so it can fade out.
  const [visible, setVisible] = React.useState(false);
  const closeRef = React.useRef(null);
  const lastFocus = React.useRef(null);

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      setVisible(true);
      document.documentElement.classList.add('about-open');
      const t = setTimeout(() => closeRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
    document.documentElement.classList.remove('about-open');
    if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    const t = setTimeout(() => setVisible(false), 350);
    return () => clearTimeout(t);
  }, [open]);

  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted || (!open && !visible)) return null;

  return ReactDOM.createPortal(
    <div
      className={`about-lightbox${open ? ' about-lightbox--open' : ''}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="about-lightbox__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-lightbox-title"
      >
        <button
          ref={closeRef}
          type="button"
          className="about-lightbox__close"
          onClick={onClose}
          aria-label="Close about"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <figure className="about-lightbox__photo">
          <img src="/media/profile-photo.jpg" alt="Jacob smiling in a gallery, next to a framed portrait" width="529" height="720" />
        </figure>
        <div className="about-lightbox__body">
          <h2 id="about-lightbox-title" className="about-lightbox__title">More about me</h2>
          {paragraphs.map((html, i) => (
            // CMS-authored HTML (links); same trust level as the rest of the site's CMS copy.
            // eslint-disable-next-line react/no-danger
            <p key={i} className="about-lightbox__text" dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AboutLightbox;
