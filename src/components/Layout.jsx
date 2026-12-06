import React from 'react';
import PropTypes from 'prop-types';
import Footer from './Footer';
import OrangeJuiceCursor from './OrangeJuiceCursor';
import '../styles/index.scss';

const Layout = ({ children }) => {
  return (
    <>
      <OrangeJuiceCursor />
      <div className="page-entrance-shell">
        <main className="page-entrance">{children}</main>
      </div>
      {/* Fixed to the bottom of the viewport. Kept outside .page-entrance-shell:
          the entrance animation's transform would break position: fixed. */}
      <Footer />
    </>
  );
};

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Layout;
