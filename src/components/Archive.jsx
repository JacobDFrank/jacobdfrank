import React, { useEffect, useRef } from 'react';
import { useStaticQuery, graphql, Link } from 'gatsby';

const POST_ARCHIVE_QUERY = graphql`
  query ArchiveQuery {
    allMarkdownRemark(
      limit: 6,
      filter: { fileAbsolutePath: { regex: "/projects/" }, frontmatter: { published: { ne: false } } },
      sort: { frontmatter: { date: DESC } }
    ) {
      edges {
        node {
          frontmatter {
            title
            URLpath
            published
            date
            cardTitle
            cardLine
            thumbnail
          }
        }
      }
    }
  }
`;

const Archive = () => {
  const data = useStaticQuery(POST_ARCHIVE_QUERY);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const section = sectionRef.current;
    if (!section) return;

    // ── Mouse tracking: update --mouse-x/y on each card for the spotlight glow ──
    const onMouseMove = (e) => {
      const cards = section.querySelectorAll('.project');
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mouse-x', `${x}%`);
        card.style.setProperty('--mouse-y', `${y}%`);
      });
    };

    section.addEventListener('mousemove', onMouseMove, { passive: true });

    // ── Land on "Past projects" when arriving via /#projects ──────────────────
    // Case-study breadcrumbs link here with a full page load. Gatsby would
    // otherwise restore the old scroll position saved for "/" (often the
    // bottom half of the page), so scroll to the section explicitly once
    // layout has settled.
    let hashTimer;
    if (window.location.hash === '#projects') {
      hashTimer = setTimeout(() => {
        const top = section.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
      }, 50);
    }

    // ── GSAP staggered entrance ────────────────────────────────────────────────
    let cancelled = false;
    let batchTriggers = [];

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      (async () => {
        const { gsap } = await import('gsap');
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);

        const cols = Array.from(section.querySelectorAll('.grid__col'));
        if (!cols.length) return;

        // Pre-hide so cards animate in rather than flash
        gsap.set(cols, { opacity: 0, y: 20 });

        batchTriggers = ScrollTrigger.batch(cols, {
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.52,
              stagger: 0.08,
              ease: 'power2.out',
              clearProps: 'all',
            });
          },
          once: true,
          start: 'top 90%',
        }) || [];
      })();
    }

    return () => {
      cancelled = true;
      clearTimeout(hashTimer);
      section.removeEventListener('mousemove', onMouseMove);
      batchTriggers.forEach((t) => t.kill());
    };
  }, []);

  const { allMarkdownRemark } = data;

  return (
    // Image cards: rounded thumbnail + short title + one line of text.
    <section className="projects grid projects--image-cards" id="projects" ref={sectionRef}>
      <h2 className="projectListing--title">Past projects</h2>
      {allMarkdownRemark.edges.map((project) => {
        const { title, URLpath, cardTitle, cardLine, thumbnail } = project.node.frontmatter;
        return (
          <div
            className="grid__col grid__col--1-of-3 grid__col--m-1-of-2"
            key={URLpath}
          >
            <div className="project">
              <Link to={`/projects${URLpath}`}>
                <div className="project-card__thumb">
                  {thumbnail ? (
                    <img src={thumbnail} alt="" loading="lazy" />
                  ) : (
                    <span className="project-card__thumb-fallback" aria-hidden="true">
                      {(cardTitle || title).charAt(0)}
                    </span>
                  )}
                </div>
                <h3 className="projectListing--project-title">{cardTitle || title}</h3>
                {cardLine && (
                  <span className="project-card__line">{cardLine}</span>
                )}
              </Link>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default Archive;
