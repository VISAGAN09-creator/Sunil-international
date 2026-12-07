import { useRef } from "react";
import AnimatedCounter from "@/components/AnimatedCounter";
import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import ServicesSection from "@/components/ServicesSection";
import { useGsapSectionAnimations } from "@/lib/animations";

const highlights = [
  ["Puzhal & Manali", "Strategic North Chennai warehouse locations supporting industrial and port cargo flows."],
  ["Port & CFS connectivity", "Convenient connectivity to Chennai Port and major Container Freight Stations."],
  ["Dedicated handling teams", "In-house operational teams with 24 labour personnel and 6 shop-floor supervisors."],
  ["Flexible arrangements", "Short-term, long-term and dedicated warehouse space structured around client requirements."],
] as const;

const WarehouseFacilities = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  useGsapSectionAnimations(pageRef, []);

  return (
    <div ref={pageRef}>
      <PageMeta
        title="Warehouse Facilities | Sunil International Public Warehouse Chennai"
        description="Explore approximately 100,000 sq. ft. of covered warehouse capacity in operation, additional open-yard storage and five storage solutions in Chennai."
      />
      <PageBanner
        eyebrow="Storage capabilities"
        title="Warehouse Facilities"
        description="Spacious, secure and strategically located warehousing facilities in Puzhal and Manali, Chennai."
      />

      <section className="section facility-capacity" aria-label="Covered warehouse capacity">
        <div className="wrap facility-capacity__inner" data-gsap="fade-up">
          <div>
            <span className="eyebrow">Covered storage in operation</span>
            <p className="facility-capacity__number">
              <AnimatedCounter end={100000} prefix="~" suffix=" sq. ft." />
            </p>
          </div>
          <p>
            Complemented by additional open-yard storage across our Puzhal and Manali facilities to accommodate diverse
            industrial and commercial consignments.
          </p>
        </div>
      </section>

      <ServicesSection heading="Five storage solutions" />

      <section className="section storage-details">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow">Operational readiness</span>
            <h2>Facility highlights</h2>
            <p>Storage and handling arrangements are planned around cargo characteristics and operational needs.</p>
          </div>
          <div className="facility-highlights" data-gsap="stagger-group">
            {highlights.map(([title, description]) => (
              <article key={title} data-gsap="stagger-item">
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <p className="storage-note" data-gsap="fade-up">
            Facilities support industrial goods, engineering materials, imported cargo, raw materials and finished
            products, subject to applicable storage requirements.
          </p>
        </div>
      </section>

      <ContactCTA
        title="Looking for reliable warehouse space in Chennai?"
        description="Share your cargo, required square footage and expected storage duration to request a warehouse quotation."
        buttonText="Request a Warehouse Quotation"
      />
    </div>
  );
};

export default WarehouseFacilities;
