// components/Footer/footer.jsx
import React from 'react';

const Footer = ({ darkMode }) => {
  return (
    <footer className={`${darkMode ? 'bg-dark border-secondary' : 'bg-light'} border-top py-4 mt-auto`}>
      <div className="container-fluid">
        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <p className={`mb-0 ${darkMode ? 'text-light' : 'text-muted'}`}>
              © 2026 CoolUI. All rights reserved.
            </p>
          </div>
          <div className="col-md-6">
            <div className="d-flex gap-3 justify-content-center justify-content-md-end">
              {['About', 'Privacy', 'Terms', 'Contact'].map((link, index) => (
                <a
                  key={index}
                  href="#"
                  className={`text-decoration-none ${darkMode ? 'text-light' : 'text-muted'}`}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;