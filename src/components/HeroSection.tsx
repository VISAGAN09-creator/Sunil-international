import { Link } from "react-router-dom";

const HeroSection = () => (
  <section className="hero hero--split" data-enter aria-labelledby="hero-h">
    <div className="wrap">
      <div className="hero-text grid hero__grid">
        <div className="hero__text span-5">
          <h1 id="hero-h">Welcome to Sunil International</h1>
          <p className="hero__lead">
            Welcome to Sunil International
          </p>
          <p>Reliable Warehousing. Efficient Operations. Seamless Logistics.</p>
          <div className="btn-row">
            <Link className="btn btn--primary" to="/warehouse-facilities">
              Explore Our Facilities
            </Link>
            <Link className="btn btn--secondary" to="/contact">Request a Warehouse Quotation</Link>
          </div>
        </div>
        <figure className="hero__media span-6 start-7" data-subject="warehouse">
          <img
            src="/assets/img/photo-f9436500-960.jpg"
            srcSet="/assets/img/photo-f9436500-500.jpg 500w, /assets/img/photo-f9436500-960.jpg 960w"
            sizes="(max-width: 639px) 100vw, (max-width: 1279px) 80vw, 60vw"
            width={960}
            height={640}
            alt="Licensed reference image of pallet racks inside a warehouse"
            decoding="async"
            data-source="stand-in"
            data-subject="warehouse"
          />
          <figcaption>Licensed reference image, not company premises.</figcaption>
        </figure>
      </div>
    </div>
  </section>
);

export default HeroSection;
