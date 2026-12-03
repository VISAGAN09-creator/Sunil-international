import { Link } from "react-router-dom";

const AboutSection = () => (
  <section className="section about-section" id="about" aria-labelledby="about-h">
    <div className="wrap grid about-layout">
      <div className="section-head span-4">
        <h2 id="about-h">About Sunil International</h2>
      </div>
      <div className="about-copy span-7 start-6">
        <p className="about-statement">Welcome to Sunil International in Chennai.</p>
        <p>Sunil International (Public Warehouse) is a Chennai-based warehousing and logistics service provider with over 16 years of logistics experience.</p>
        <p>We work with importers, exporters, manufacturers, traders and 3PL companies to discuss dependable warehouse infrastructure and flexible logistics support.</p>
        <Link className="link" to="/about">About the company</Link>
      </div>
    </div>
  </section>
);

export default AboutSection;
