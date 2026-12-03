import { type MouseEvent } from "react";
import { Link, NavLink } from "react-router-dom";

const Navbar = () => {
  const closeMobileMenu = (event: MouseEvent<HTMLAnchorElement>) => {
    const header = event.currentTarget.closest("header.nav");
    if (header?.classList.contains("is-open")) {
      header.classList.remove("is-open");
      document.body.classList.remove("nav-locked");
      header.querySelector(".nav__toggle")?.setAttribute("aria-expanded", "false");
    }
  };

  const links = [
    ["/", "Home"],
    ["/about", "About Us"],
    ["/warehouse-facilities", "Warehouse Facilities"],
    ["/infrastructure", "Infrastructure"],
    ["/gallery", "Gallery"],
    ["/contact", "Contact Us"],
  ] as const;

  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="nav__brand">
          <Link className="nav__logo" to="/" aria-label="Home" onClick={closeMobileMenu}>
            <img src="/images/sunillogo.png" alt="" width="40" height="40" />
          </Link>
          <span className="nav__wordmark">Sunil International Public Warehouse</span>
        </div>
        <nav className="nav__links" id="primary-nav" aria-label="Main navigation">
          {links.map(([to, label]) => (
            <div className="nav__item" key={to}>
              <NavLink className="nav__link" to={to} end={to === "/"} onClick={closeMobileMenu}>
                {label}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="nav__actions">
          <Link className="btn btn--primary" to="/contact" onClick={closeMobileMenu}>
            Get in touch
          </Link>
        </div>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-controls="primary-nav"
          aria-label="Toggle navigation menu"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
