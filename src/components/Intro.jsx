import React, { useEffect } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import GrabbableOrange from './GrabbableOrange';
import OrangeStickers from './OrangeStickers';
import { splitAbout } from './AboutLightbox';

const HOMEPAGE_QUERY = graphql`
  query HomePageQuery {
    allMarkdownRemark(
      filter: { fileAbsolutePath: { regex: "/content/" } }
    ) {
      edges {
        node {
          id
          frontmatter {
            title
            intro
            about1
          }
        }
      }
    }
  }
`;

/**
 * Homepage hero, Swiss-poster style: a big still orange (grab it and fling it) with a huge
 * JACOB FRANK headline (the CMS `intro` field) overlapping its lower edge, a
 * fruit stickers stuck around the orange, then
 * the intro copy from the CMS.
 */
const Intro = () => {
  const data = useStaticQuery(HOMEPAGE_QUERY);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let cancelled = false;
    (async () => {
      const { gsap } = await import('gsap');
      const SplittingMod = await import('splitting');
      if (cancelled) return;
      const Splitting = SplittingMod.default || SplittingMod;

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero__globe', { scale: 0.7, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0);

      const word = Splitting({ target: '.hero__word', by: 'chars' });
      if (word && word[0]) {
        tl.from(word[0].chars, {
          yPercent: 110,
          duration: 0.9,
          stagger: 0.045,
          clearProps: 'transform',
        }, 0.25);
      }
      tl.from('.hero__sub', { y: 16, opacity: 0, duration: 0.8, clearProps: 'all' }, 0.8);
    })();

    return () => { cancelled = true; };
  }, []);

  const node = data.allMarkdownRemark.edges[0]?.node;
  if (!node) return null;

  return (
    <section className="hero">
      <div className="hero__stage">
        {/* Stickers live inside the orange's box so they hug it at any size. */}
        <GrabbableOrange className="hero__globe" flyerClassName="hero__globe--flying" pulse={false} phonePickupScale={0.5}>
          <OrangeStickers />
        </GrabbableOrange>

        <h1 className="hero__word">{node.frontmatter.intro}</h1>
        <p className="hero__sub">Senior product designer at Adobe</p>
      </div>

      <code
        className="about--text mono hero__about"
        // First paragraph only; the rest lives in the footer's About lightbox.
        dangerouslySetInnerHTML={{ __html: splitAbout(node.frontmatter.about1).first }}
      />
    </section>
  );
};

export default Intro;
