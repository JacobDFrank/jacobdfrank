import React from 'react';
import Layout from '../../components/Layout';
import SEO from '../../components/Seo';
import TravelChecklist from '../../components/travel/TravelChecklist';
import playaDelCarmen from '../../data/travel/playa-del-carmen.json';

const PlayaDelCarmenPage = () => (
  <Layout>
    <section className="travel-list">
      <a href="/travel-lists/" className="cs-home-btn">All location guides</a>
      <h1 className="travel-list__title">{playaDelCarmen.title}, Mexico</h1>
      <p className="travel-list__intro">{playaDelCarmen.description}</p>
      <TravelChecklist guide={playaDelCarmen} />
    </section>
  </Layout>
);

export default PlayaDelCarmenPage;

export const Head = () => (
  <>
    <SEO title="Playa del Carmen save list" description={playaDelCarmen.description} />
    <meta name="robots" content="noindex" />
  </>
);
