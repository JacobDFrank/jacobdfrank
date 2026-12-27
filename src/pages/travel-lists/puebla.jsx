import React from 'react';
import Layout from '../../components/Layout';
import SEO from '../../components/Seo';
import TravelChecklist from '../../components/travel/TravelChecklist';
import puebla from '../../data/travel/puebla.json';

const PueblaPage = () => (
  <Layout>
    <section className="travel-list">
      <a href="/travel-lists/" className="cs-home-btn">All location guides</a>
      <h1 className="travel-list__title">Puebla, Mexico</h1>
      <p className="travel-list__intro">{puebla.description}</p>
      <TravelChecklist guide={puebla} />
    </section>
  </Layout>
);

export default PueblaPage;

export const Head = () => (
  <>
    <SEO title="Puebla save list" description={puebla.description} />
    <meta name="robots" content="noindex" />
  </>
);
