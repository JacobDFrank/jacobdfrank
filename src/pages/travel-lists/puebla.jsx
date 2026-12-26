import React, { useEffect, useRef, useState } from 'react';
import Layout from '../../components/Layout';
import SEO from '../../components/Seo';

const LIST_URL = '/travel-lists/puebla-list/index.html';
const DESCRIPTION = '76 places to eat, drink, see, shop and stay in and around Puebla, Mexico, from six travel articles, each with a Google Maps link and a short note to copy.';

const PueblaPage = () => {
  const observerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => {
    if (observerRef.current) observerRef.current.disconnect();
  }, []);

  const handleLoad = (event) => {
    if (observerRef.current) observerRef.current.disconnect();
    const frame = event.currentTarget;
    const doc = frame.contentDocument;
    setLoading(false);
    if (!doc || !doc.querySelector('#list .note')) {
      setFailed(true);
      return;
    }
    setFailed(false);
    const resize = () => {
      frame.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`;
    };
    resize();
    observerRef.current = new ResizeObserver(resize);
    observerRef.current.observe(doc.body);
  };

  return (
    <Layout>
      <section className="travel-list">
        <a href="/#projects" className="cs-home-btn">Back to home</a>
        <h1 className="travel-list__title">Travel lists</h1>
        <p className="travel-list__intro">Puebla, Mexico. Places worth saving, with notes to take along.</p>
        {loading && <p role="status">Loading the Puebla checklist...</p>}
        {failed && (
          <p role="alert">
            The embedded checklist could not load. <a href={LIST_URL}>Open the Puebla checklist directly.</a>
          </p>
        )}
        <iframe
          className="travel-list__frame"
          src={LIST_URL}
          title="Puebla save list"
          allow="clipboard-write"
          onLoad={handleLoad}
        />
      </section>
    </Layout>
  );
};

export default PueblaPage;

export const Head = () => (
  <>
    <SEO title="Puebla save list" description={DESCRIPTION} />
    <meta name="robots" content="noindex" />
  </>
);
