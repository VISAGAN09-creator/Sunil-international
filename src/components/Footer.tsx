import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import CompanyContactLinks from "@/components/CompanyContactLinks";
import LocationMap from "@/components/LocationMap";
import ManagedImage from "@/components/ManagedImage";
import { openCookieSettings } from "@/lib/cookieConsent";
import { prefetchPublishedRoute, useSiteSettings } from "@/hooks/useCms";

const Footer = () => {
  const settings = useSiteSettings();
  const tagline = settings.footerTagline || "Public warehousing and cargo handling in Chennai.";
  const copyrightName = settings.copyrightText || settings.companyName;

  return (
    <footer className="footer closing footer--dark" id="footer" aria-label="Site footer">
      <div className="wrap">
        <div className="closing__links">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-brand__head">
                <Link className="nav__logo" to="/" aria-label="Home">
                  <ManagedImage
                    path={settings.logoStoragePath || undefined}
                    src={settings.logoUrl || "/images/sunillogo.png"}
                    alt=""
                    width={48}
                    height={48}
                  />
                </Link>
                <strong className="footer-brand__name">{settings.companyName}</strong>
              </div>
              <p className="footer__lede">{tagline}</p>
              <p className="footer__lede">{settings.footerText || settings.companyDescription}</p>
              {settings.locationsText && (
                <p className="footer__location">{settings.locationsText}</p>
              )}
            </div>

            <div className="footer__col footer__col--ops">
              <h3>Operations</h3>
              <ul>
                <li>
                  <Link
                    to="/about"
                    onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/about")}
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/warehouse-facilities"
                    onMouseEnter={() =>
                      typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/warehouse-facilities")
                    }
                  >
                    Warehouse Facilities
                  </Link>
                </li>
                <li>
                  <Link
                    to="/infrastructure"
                    onMouseEnter={() =>
                      typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/infrastructure")
                    }
                  >
                    Infrastructure
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer__col footer__col--explore">
              <h3>Explore</h3>
              <ul>
                <li>
                  <Link
                    to="/"
                    onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/")}
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/gallery"
                    onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/gallery")}
                  >
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    onMouseEnter={() => typeof prefetchPublishedRoute === "function" && prefetchPublishedRoute("/contact")}
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer__col footer__col--contact">
              <h3>Contact</h3>
              <CompanyContactLinks />
              {Object.entries(settings.socialLinks ?? {}).filter(
                (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].startsWith("https://"),
              ).length > 0 && (
                <ul className="footer-social-links">
                  {Object.entries(settings.socialLinks)
                    .filter(
                      (entry): entry is [string, string] =>
                        typeof entry[1] === "string" && entry[1].startsWith("https://"),
                    )
                    .map(([name, url]) => (
                      <li key={name}>
                        <a href={url} target="_blank" rel="noreferrer">
                          {name[0].toUpperCase() + name.slice(1)}
                        </a>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className="footer__col footer__col--map">
              <h3>Location Map</h3>
              <LocationMap variant="footer" />
            </div>
          </div>

          <div className="footer__legal">
            <span>
              © {new Date().getFullYear()} {copyrightName}. All Rights Reserved.
            </span>
            <div className="footer__legal-links">
              <button
                type="button"
                className="footer__cookie-btn"
                onClick={openCookieSettings}
              >
                <Cookie size={14} aria-hidden="true" />
                Cookie Settings
              </button>
              <Link className="credits" to="/gallery">
                Warehouse &amp; operations gallery
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
