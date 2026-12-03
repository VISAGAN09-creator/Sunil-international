import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import ServicesSection from "@/components/ServicesSection";

const highlights = [
  ["Puzhal and Manali", "Warehouse locations in Chennai, Tamil Nadu."],
  ["Port and CFS connectivity", "Convenient connectivity to Chennai Port and major Container Freight Stations."],
  ["Cargo-handling teams", "Dedicated cargo-handling and operational teams."],
  ["Flexible arrangements", "Short-term, long-term and dedicated warehouse space based on requirements."],
];

const WarehouseFacilities = () => (
  <>
    <PageMeta title="Warehouse Facilities | Public Warehouse in Chennai" description="Explore approximately 100,000 sq. ft. of covered warehouse capacity in operation, additional open-yard storage and five storage solutions in Chennai." />
    <PageBanner title="Warehouse Facilities" description="Spacious. Strategically located. Planned around your cargo requirements." />
    <section className="section facility-capacity" aria-label="Covered warehouse capacity">
      <div className="wrap facility-capacity__inner"><div><span className="eyebrow">Covered storage in operation</span><p className="facility-capacity__number">~100,000 <span>sq. ft.</span></p></div><p>Additional open-yard storage is available at Sunil International’s Puzhal and Manali locations in Chennai.</p></div>
    </section>
    <ServicesSection heading="Five storage solutions" />
    <section className="section storage-details"><div className="wrap">
      <div className="section-head"><h2>Facility highlights</h2><p>Storage and handling arrangements are discussed according to cargo type and operational requirements.</p></div>
      <div className="facility-highlights">{highlights.map(([title, description]) => <article key={title}><h3>{title}</h3><p>{description}</p></article>)}</div>
      <p className="storage-note">Facilities support industrial goods, engineering materials, imported cargo, raw materials and finished products, subject to applicable storage requirements.</p>
    </div></section>
    <ContactCTA title="Looking for reliable warehouse space in Chennai?" description="Share your cargo, space and expected storage duration to request a warehouse quotation." />
  </>
);

export default WarehouseFacilities;
