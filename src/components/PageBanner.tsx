import { Link } from "react-router-dom";

interface PageBannerProps {
  title: string;
  description: string;
  eyebrow?: string;
}

const PageBanner = ({ title, description, eyebrow }: PageBannerProps) => (
  <section className="section page-banner" aria-labelledby="page-title">
    <div className="wrap page-banner__inner">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <div className="page-banner__copy">
        {eyebrow && <span className="page-banner__eyebrow">{eyebrow}</span>}
        <h1 id="page-title">{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  </section>
);

export default PageBanner;
