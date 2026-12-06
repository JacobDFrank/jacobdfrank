import React from 'react';
import Layout from '../components/Layout';
import SEO from '../components/Seo';
import Archive from '../components/Archive';
import Intro from '../components/Intro';
import OrangeEffects from '../components/OrangeEffects';

/**
 * Homepage. The orange is the spinning globe in the hero (OrangeGlobe);
 * OrangeEffects only adds the zest particles on fast mouse moves.
 */
const IndexPage = () => (
  <>
    <OrangeEffects />
    <Layout>
      <Intro />
      <Archive />
    </Layout>
  </>
);

export default IndexPage;

export const Head = () => (
  <SEO title="Home" keywords={['portfolio', 'designer', 'adobe']} />
);
