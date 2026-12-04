import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import { prefetchPublishedRoute, useSiteSettings } from "@/hooks/useCms";

const links = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/warehouse-facilities", "Warehouse Facilities"],
  ["/infrastructure", "Infrastructure"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact Us"],
] as const;

const safeCtaUrl = (url?: string) => (url && (url.startsWith("/") || /^https:\/\//i.test(url)) ? url : "/contact");

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const settings = useSiteSettings();
  const wordmark = settings.navWordmark || "Sunil International Public Warehouse";
  const ctaText = settings.navCtaText || "Get in touch";
  const ctaUrl = safeCtaUrl(settings.navCtaUrl);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("nav-locked", menuOpen);
    return () => {
      document.body.classList.remove("nav-locked");
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const media = window.matchMedia?.("(min-width: 1024px)");
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    media?.addEventListener?.("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      media?.removeEventListener?.("change", onMediaChange);
    };
  }, [menuOpen]);

  const closeMobileMenu = () => {
    setMenuOpen(false);
    const header = document.querySelector("header.nav");
    if (header?.classList.contains("is-open")) {
      header.classList.remove("is-open");
    }
    document.body.classList.remove("nav-locked");
  };

  return (
    <header className={`nav nav--centre${menuOpen ? " is-open" : ""}`}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="nav__brand">
          <Link className="nav__logo" to="/" aria-label="Home" onClick={closeMobileMenu}>
            <ManagedImage
              path={settings.logoStoragePath || undefined}
              src={settings.logoUrl || "/images/sunillogo.png"}
              alt=""
              width={40}
              height={40}
            />
          </Link>
          <Link className="nav__wordmark" to="/" onClick={closeMobileMenu}>
            {wordmark}
          </Link>
        </div>
        <nav className="nav__links" id="primary-nav" aria-label="Main navigation">
          {links.map(([to, label]) => (
            <div className="nav__item" key={to}>
              <NavLink
                className="nav__link"
                to={to}
                end={to === "/"}
                onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(to)}
                onFocus={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(to)}
                onTouchStart={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(to)}
                onClick={closeMobileMenu}
              >
                {label}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="nav__actions">
          {ctaUrl.startsWith("/") ? (
            <Link
              className="btn btn--primary"
              to={ctaUrl}
              onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(ctaUrl)}
              onFocus={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(ctaUrl)}
              onTouchStart={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute(ctaUrl)}
              onClick={closeMobileMenu}
            >
              {ctaText}
            </Link>
          ) : (
            <a className="btn btn--primary" href={ctaUrl} onClick={closeMobileMenu}>
              {ctaText}
            </a>
          )}
        </div>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
