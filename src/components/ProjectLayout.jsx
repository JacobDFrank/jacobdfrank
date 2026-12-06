import React, { useState, useEffect, useRef } from 'react';
import Layout from './Layout';
import SEO from './Seo';
import CaseStudyNav from './CaseStudyNav';
import StatsCountUp from './StatsCountUp';
import OrangeEffects from './OrangeEffects';
import GrabbableOrange from './GrabbableOrange';
import OrangeStickers from './OrangeStickers';
import Sticker from './Sticker';

// Menu sticker colours, cycled (the site's four).
const MENU_COLORS = ['white', 'yellow', 'green', 'red'];
const MENU_TILTS = [-4, 3, -2, 4, -3];
import { graphql } from 'gatsby';

const ArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M2.29297 8.00004L2.64652 7.64648L5.64652 4.64648L6.35363 5.35359L4.20718 7.50004L12.5001 7.50004V8.50004L4.20718 8.50004L6.35363 10.6465L5.64652 11.3536L2.64652 8.35359L2.29297 8.00004Z" fill="currentColor" />
  </svg>
);

const MenuIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="cs-hn--pill__menu-icon">
    <path fillRule="evenodd" clipRule="evenodd" d="M1 3H15V4H1V3ZM1 7H15V8H1V7ZM15 11H1V12H15V11Z" fill="currentColor" />
  </svg>
);

const ProjectLayout = ({ data, location }) => {
  const { markdownRemark, allMarkdownRemark } = data;
  const { title, description, timePeriod, URLpath } = markdownRemark.frontmatter;

  const allProjects   = allMarkdownRemark.edges.map(e => e.node.frontmatter);
  const otherProjects = allProjects.filter(p => p.URLpath !== URLpath);

  const [menuOpen, setMenuOpen]     = useState(false);
  const menuRef = useRef(null);

  const handleToggle = () => setMenuOpen(v => !v);

  // Close flyout on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  return (
    <>
      <OrangeEffects />

      <Layout location={location}>
        <div className="casestudy-container">
          <div className="markdown-body">
            <div id="cs-page-header">

              {/* Breadcrumb + Other Projects flyout on one line */}
              <div className="cs-page-header-nav">
                {otherProjects.length > 0 && (
                  <div className="cs-projects-menu" ref={menuRef}>
                    <button
                      className="cs-hn cs-hn--pill cs-hn--pill--icon-only cs-hn--pill--plain-trigger"
                      onClick={handleToggle}
                      aria-expanded={menuOpen}
                      aria-haspopup="listbox"
                      aria-label="Other projects"
                      type="button"
                    >
                      <MenuIcon />
                    </button>

                    {menuOpen && (
                      <div
                        className="cs-projects-flyout"
                        role="listbox"
                        aria-label="Other projects"
                      >
                        {/* Styled like the footer: oval sticker links. */}
                        <Sticker
                          as="a"
                          href="/"
                          shape="oval"
                          color="white"
                          tilt={-3}
                          className="cs-projects-flyout__item"
                          role="option"
                        >
                          Home
                        </Sticker>
                        <div className="cs-projects-flyout__heading">
                          Other projects
                        </div>
                        {otherProjects.map((p, i) => (
                          <Sticker
                            as="a"
                            key={p.URLpath}
                            href={`/projects${p.URLpath}`}
                            shape="oval"
                            color={MENU_COLORS[(i + 1) % MENU_COLORS.length]}
                            tilt={MENU_TILTS[i % MENU_TILTS.length]}
                            delay={0.03 * (i + 1)}
                            className="cs-projects-flyout__item"
                            role="option"
                          >
                            {p.title}
                          </Sticker>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <nav className="cs-hn cs-hn--breadcrumb" aria-label="Breadcrumb">
                  <a href="/#projects" className="cs-hn__crumb-home">
                    <span className="cs-hn__crumb-long">Jacob's projects</span>
                    <span className="cs-hn__crumb-short">Projects</span>
                  </a>
                  <span className="cs-hn__sep" aria-hidden="true">/</span>
                  <span className="cs-hn__crumb-current">{title}</span>
                </nav>

                {/* Small still orange, across from the breadcrumbs. Click: home.
                    Drag: pick it up and fling it. */}
                <GrabbableOrange as="a" href="/" className="cs-header-orange" aria-label="Jacob Frank — home">
                  <OrangeStickers />
                </GrabbableOrange>
              </div>

              {/* Eyebrow: time period above the title */}
              {timePeriod && (
                <div className="cs-page-eyebrow">{timePeriod}</div>
              )}

              <h1>{title}</h1>
              <p>{description}</p>
            </div>
            <CaseStudyNav />
            <StatsCountUp />
            <div className="content" dangerouslySetInnerHTML={{ __html: markdownRemark.html }} />
          </div>
          <a href="/" className="cs-home-btn">
            <ArrowLeft />
            Go to other projects
          </a>
        </div>
      </Layout>
    </>
  );
};

export default ProjectLayout;

export const Head = ({ data }) => (
  <SEO
    title={data.markdownRemark.frontmatter.title}
    description={data.markdownRemark.frontmatter.description}
  />
);

export const query = graphql`
  query PostQuery($URLpath: String!) {
    markdownRemark(frontmatter: { URLpath: { eq: $URLpath } }) {
      html
      frontmatter {
        title
        date
        URLpath
        timePeriod
        description
      }
    }
    allMarkdownRemark(
      filter: { frontmatter: { published: { eq: true } } }
      sort: { frontmatter: { date: DESC } }
    ) {
      edges {
        node {
          frontmatter {
            title
            URLpath
          }
        }
      }
    }
  }
`;
