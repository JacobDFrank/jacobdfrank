import React from 'react';

const Footer = () => (
  <footer className="footer--container">
    <nav className="footer--links" aria-label="Contact and social links">
      <a className="footer--link" href="mailto:frankjacob42@gmail.com?Subject=Hey%27s%20There">Email</a>
      <a className="footer--link" target="_blank" rel="noopener noreferrer" href="https://www.jacobdfrank.com/media/Jacob_Frank_Resume.pdf">Resume</a>
      {/* <a className="footer--link" target="_blank" rel="noopener noreferrer" href="https://github.com/JacobDFrank">Github</a> */}
      <a className="footer--link" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/jacobdfrank">LinkedIn</a>
      <a className="footer--link" target="_blank" rel="noopener noreferrer" href="https://bsky.app/profile/jacobfrank.bsky.social">Bluesky</a>
    </nav>
  </footer>
);

export default Footer;
