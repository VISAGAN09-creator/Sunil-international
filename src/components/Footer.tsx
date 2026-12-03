import { Link } from "react-router-dom";
import CompanyContactLinks from "@/components/CompanyContactLinks";
import { useSiteSettings } from "@/hooks/useCms";

const Footer = () => {
  const settings = useSiteSettings();
  return (
  <footer className="footer closing footer--dark" id="footer" aria-labelledby="footer-h">
    <div className="wrap">
      <div className="closing__cta close--type">
        <div className="section-head">
          <h2 id="footer-h">Need warehouse storage?</h2>
          <p>Share the goods, space and storage period you have in mind.</p>
        </div>
        <Link className="btn btn--primary btn--xl" to="/contact">Enquire about storage</Link>
      </div>
      <div className="closing__links">
        <div className="grid footer-grid">
          <div className="span-3 footer-brand">
            <div className="footer-brand__head">
              <Link className="nav__logo" to="/" aria-label="Home">
                <img src="/images/sunillogo.png" alt="" width="40" height="40" />
              </Link>
              <strong className="footer-brand__name">{settings.companyName}</strong>
            </div>
            <p className="footer__lede">Sunil International – Welcome to Sunil International.</p>
            <p className="footer__lede">{settings.footerText || settings.companyDescription}</p>
          </div>
          <div className="span-3 footer__col">
            <h3>Warehouse</h3>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/warehouse-facilities">Warehouse Facilities</Link></li>
              <li><Link to="/infrastructure">Infrastructure</Link></li>
            </ul>
          </div>
          <div className="span-3 footer__col">
            <h3>Explore</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          <div className="span-3 footer__col">
            <h3>Contact</h3>
            <CompanyContactLinks />
            {Object.entries(settings.socialLinks ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].startsWith("https://")).length > 0 && <ul className="footer-social-links">{Object.entries(settings.socialLinks).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].startsWith("https://")).map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noreferrer">{name[0].toUpperCase() + name.slice(1)}</a></li>)}</ul>}
          </div>
        </div>
        <div className="footer__legal">
          <span>© {new Date().getFullYear()} {settings.companyName}</span>
          <a className="credits" href="/photo-credits.html">Photographs via Wikimedia Commons</a>
        </div>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
