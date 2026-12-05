import { useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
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
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const settings = useSiteSettings();
  const wordmark = settings.navWordmark || "Sunil International Public Warehouse";
  const ctaText = settings.navCtaText || "Get in touch";
  const ctaUrl = safeCtaUrl(settings.navCtaUrl);
  const phoneHref = `tel:${(settings.phone || "+91 98840 06552").replace(/[^+\d]/g, "")}`;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    document.querySelector("header.nav")?.classList.remove("is-open");
    document.body.classList.remove("nav-locked");
  };

  return (
    <header className={`nav nav--centre${menuOpen ? " is-open" : ""}${scrolled ? " is-scrolled" : ""}`}>
      <div className="nav__utility">
        <div className="wrap nav__utility-inner">
          <span className="nav__utility-item">
            <MapPin size={13} aria-hidden="true" />
            <span>{settings.locationsText || "Puzhal & Manali, Chennai"}</span>
          </span>
          <div className="nav__utility-links">
            <a className="nav__utility-item" href={phoneHref}>
              <Phone size={13} aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
            <a className="nav__utility-item" href={`mailto:${settings.email}`}>
              <Mail size={13} aria-hidden="true" />
              <span>{settings.email}</span>
            </a>
          </div>
        </div>
      </div>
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
              width={48}
              height={48}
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
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
