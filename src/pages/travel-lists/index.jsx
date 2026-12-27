import React from 'react';
import Layout from '../../components/Layout';
import SEO from '../../components/Seo';
import LocationCard from '../../components/travel/LocationCard';
import puebla from '../../data/travel/puebla.json';

const TravelListsPage = () => (
  <Layout>
    <section className="travel-list">
      <a href="/#projects" className="cs-home-btn">Back to home</a>
      <h1 className="travel-list__title">Location guides</h1>
      <p className="travel-list__intro">Places to eat, drink, wander, and stay from some of my travelling.</p>
      <div className="travel-list__cards">
        <LocationCard guide={puebla} />
      </div>
    </section>
  </Layout>
);

export default TravelListsPage;

export const Head = () => (
  <>
    <SEO title="Location guides" description="Location guides and places to save from some of my travelling, starting with Puebla, Mexico." />
    <meta name="robots" content="noindex" />
  </>
);
