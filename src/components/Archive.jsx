import React, { useEffect, useRef } from 'react';
import { useStaticQuery, graphql, Link } from 'gatsby';
import Sticker from './Sticker';

// Date-sticker colours, cycled across the grid.
const STICKER_COLORS = ['yellow', 'red', 'white', 'green'];

// A project's date sticker: its year range ("2019–2021") when timePeriod is
// one, otherwise the year of its date.
const RANGE = /^(\d{4})\s*[–-]\s*(\d{4})$/;
const stickerDate = (timePeriod, date) => {
  const m = RANGE.exec(String(timePeriod || '').trim());
  if (m) return { text: <>{m[1]}–<br />{m[2]}</>, label: `From ${m[1]} to ${m[2]}`, range: true };
  const year = date ? String(date).slice(0, 4) : null;
  return year ? { text: year, label: `From ${year}`, range: false } : null;
};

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
            timePeriod
            cardTitle
            cardLine
            thumbnail
            pinLast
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
      batchTriggers.forEach((t) => t.kill());
    };
  }, []);

  // Newest first, except projects flagged `pinLast` (e.g. Design resources),
  // which always sit at the end of the grid. Array.sort is stable.
  const projects = [...data.allMarkdownRemark.edges].sort(
    (a, b) => Number(!!a.node.frontmatter.pinLast) - Number(!!b.node.frontmatter.pinLast)
  );

  return (
    // Poster-style grid: each project is just its image, with a numbered
    // title and a year sticker overlapping it and one line of text below.
    <section className="projects grid projects--poster" id="projects" ref={sectionRef}>
      <h2 className="projectListing--title">A few past projects</h2>
      {projects.map((project, i) => {
        const { title, URLpath, cardTitle, cardLine, thumbnail, date, timePeriod } = project.node.frontmatter;
        const when = stickerDate(timePeriod, date);
        const name = cardTitle || title;
        return (
          <div className="grid__col" key={URLpath}>
            <Link to={`/projects${URLpath}`} className="project">
              <div className="project-card__media">
                {thumbnail ? (
                  <img src={thumbnail} alt="" loading="lazy" />
                ) : (
                  <span className="project-card__thumb-fallback" aria-hidden="true">
                    {name.charAt(0)}
                  </span>
                )}
                <h3 className="project-card__title">
                  <span className="project-card__num" aria-hidden="true">{i + 1}.</span>
                  {name}
                </h3>
                {when && (
                  <Sticker
                    shape="circle"
                    color={STICKER_COLORS[i % STICKER_COLORS.length]}
                    tilt={i % 2 ? 9 : -9}
                    delay={0.15 + i * 0.06}
                    className={`project-card__year${when.range ? ' project-card__year--range' : ''}`}
                    aria-label={when.label}
                  >
                    {when.text}
                  </Sticker>
                )}
              </div>
              {cardLine && (
                <span className="project-card__line">{cardLine}</span>
              )}
            </Link>
          </div>
        );
      })}
    </section>
  );
};

export default Archive;
