import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const audiencePoints = [
  "Importers and exporters handling port-bound and containerised cargo",
  "Manufacturers and industrial traders needing organized covered storage",
  "Third-party logistics (3PL) providers seeking flexible capacity in Chennai",
];

const AboutSection = () => (
  <section className="section about-section" id="about" aria-labelledby="about-h">
    <div className="wrap about-split">
      <ScrollReveal className="about-split__copy">
        <span className="section-eyebrow">Company overview</span>
        <h2 id="about-h">Dependable warehousing built around Chennai’s supply chains</h2>
        <p className="about-statement">
          Sunil International (Public Warehouse) brings over 16 years of hands-on logistics experience to commercial
          storage and cargo handling in Chennai.
        </p>
        <p className="about-body">
          Operating from Puzhal and Manali, our facilities combine covered bays, open-yard storage and in-house handling
          teams so your goods stay protected, accurately documented and ready for dispatch.
        </p>
        <ul className="about-checklist">
          {audiencePoints.map((point) => (
            <li key={point}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <Link className="btn-link" to="/about">
          <span>About the company</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </ScrollReveal>
      <ScrollReveal className="about-split__media" delay={0.08}>
        <figure className="media-frame">
          <img
            src="/images/warehouse/photo-24.webp"
            width={960}
            height={720}
            alt="Warehouse floor supervisor cabin overlooking neatly stacked cartons at Sunil International"
            loading="lazy"
            decoding="async"
          />
        </figure>
      </ScrollReveal>
    </div>
  </section>
);

export default AboutSection;
