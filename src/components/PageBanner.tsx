import { Link } from "react-router-dom";

interface PageBannerProps {
  title: string;
  description: string;
}

const PageBanner = ({ title, description }: PageBannerProps) => (
  <section className="section page-banner" aria-labelledby="page-title">
    <div className="wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <div className="page-banner__copy">
        <h1 id="page-title">{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  </section>
);

export default PageBanner;
