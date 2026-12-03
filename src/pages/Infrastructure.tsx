import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import SecuritySection from "@/components/SecuritySection";

const infrastructure = [
  ["Covered storage", "Approx. 100,000 sq. ft. in operation"],
  ["Open yard", "Additional storage space"],
  ["Forklifts", "4 forklifts"],
  ["Operational manpower", "24 in-house labour personnel"],
  ["Supervisory team", "6 shop-floor supervisors"],
  ["Security", "CCTV surveillance and burglar alarm"],
  ["Security personnel", "Guarded premises"],
  ["Vehicle movement", "Dedicated truck parking and movement areas"],
  ["Material handling", "Loading, unloading and cargo-shifting equipment"],
];

const Infrastructure = () => (
  <>
    <PageMeta title="Warehouse Infrastructure in Chennai | Sunil International" description="Review warehouse capacity, forklifts, operational manpower, security and vehicle movement facilities at Sunil International Public Warehouse." />
    <PageBanner title="Infrastructure & Operational Excellence" description="Built to handle your business needs with warehouse space, handling equipment and experienced personnel." />
    <section className="section infrastructure-table-section"><div className="wrap">
      <div className="section-head"><h2>Infrastructure highlights</h2><p>Facility specifications and operational resources.</p></div>
      <div className="infrastructure-table-wrap"><table className="infrastructure-table"><thead><tr><th scope="col">Infrastructure</th><th scope="col">Details</th></tr></thead><tbody>{infrastructure.map(([name, detail]) => <tr key={name}><th scope="row">{name}</th><td>{detail}</td></tr>)}</tbody></table></div>
    </div></section>
    <SecuritySection />
    <section className="section location-section"><div className="wrap">
      <div className="section-head"><h2>Strategic location advantage</h2><p>Locations in Puzhal and Manali connect warehouse operations with Chennai’s logistics and industrial network.</p></div>
      <div className="facility-highlights">
        <article><h3>Chennai Port</h3><p>Connectivity to Chennai Port.</p></article>
        <article><h3>Container Freight Stations</h3><p>Proximity to major CFS locations.</p></article>
        <article><h3>Road and transport networks</h3><p>Access to road and transport networks.</p></article>
        <article><h3>Industrial and manufacturing hubs</h3><p>Connectivity to industrial and manufacturing hubs.</p></article>
      </div>
      <p className="storage-note">Infrastructure is suitable for container cargo and ODC support, subject to operational requirements.</p>
    </div></section>
    <ContactCTA title="Ask about our warehouse infrastructure" description="Contact us to discuss your cargo and operational requirements." />
  </>
);

export default Infrastructure;
