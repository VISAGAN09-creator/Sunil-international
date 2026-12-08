import { lazy, Suspense, useRef } from "react";
import { Anchor, Building2, Container, Forklift, Route, ShieldCheck, Users, Warehouse } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";
import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import SecuritySection from "@/components/SecuritySection";
import { useGsapSectionAnimations } from "@/lib/animations";

const Warehouse3DExplorer = lazy(() => import("@/components/Warehouse3DExplorer"));

const keyMetrics = [
  { icon: Warehouse, value: 100000, prefix: "~", suffix: " sq. ft.", label: "Covered Storage in Operation" },
  { icon: Forklift, value: 4, prefix: "", suffix: "", label: "Industrial Forklifts" },
  { icon: Users, value: 24, prefix: "", suffix: "", label: "In-house Labour Personnel" },
  { icon: ShieldCheck, value: 6, prefix: "", suffix: "", label: "Shop-floor Supervisors" },
] as const;

const infrastructure = [
  ["Covered storage", "Approx. 100,000 sq. ft. in operation"],
  ["Open yard", "Additional outdoor storage space"],
  ["Forklifts", "4 forklifts"],
  ["Operational manpower", "24 in-house labour personnel"],
  ["Supervisory team", "6 shop-floor supervisors"],
  ["Security", "CCTV surveillance and burglar alarm"],
  ["Security personnel", "Guarded premises"],
  ["Vehicle movement", "Dedicated truck parking and movement areas"],
  ["Material handling", "Loading, unloading and cargo-shifting equipment"],
] as const;

const locationAdvantages = [
  { icon: Anchor, title: "Chennai Port", detail: "Convenient connectivity to Chennai Port for import and export flows." },
  { icon: Container, title: "Container Freight Stations", detail: "Proximity to major CFS locations supporting container turnaround." },
  { icon: Route, title: "Road & transport networks", detail: "Access to major road and freight corridors across Tamil Nadu." },
  { icon: Building2, title: "Industrial & manufacturing hubs", detail: "Direct reach to North Chennai industrial and manufacturing belts." },
] as const;

const Infrastructure = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  useGsapSectionAnimations(pageRef, []);

  return (
    <div ref={pageRef}>
      <PageMeta
        title="Warehouse Infrastructure in Chennai | Sunil International"
        description="Review covered warehouse capacity, forklifts, operational manpower, security systems and vehicle movement facilities at Sunil International Public Warehouse."
      />
      <PageBanner
        eyebrow="Facility specifications"
        title="Infrastructure & Operational Excellence"
        description="Built to handle your business needs with covered space, material-handling equipment and experienced in-house personnel."
      />

      <section className="section infra-metrics-section">
        <div className="wrap">
          <div className="infra-metrics-grid" data-gsap="stagger-group">
            {keyMetrics.map(({ icon: Icon, value, prefix, suffix, label }) => (
              <article className="infra-metric-card" key={label} data-gsap="stagger-item">
                <span className="icon-badge" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.8} />
                </span>
                <p className="infra-metric-card__value">
                  <AnimatedCounter end={value} prefix={prefix} suffix={suffix} />
                </p>
                <h3>{label}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section infrastructure-table-section">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow">Resource breakdown</span>
            <h2>Infrastructure highlights</h2>
            <p>Verified facility specifications and dedicated operational resources in Chennai.</p>
          </div>
          <div className="infrastructure-table-wrap" data-gsap="fade-up">
            <table className="infrastructure-table">
              <thead>
                <tr>
                  <th scope="col">Infrastructure</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {infrastructure.map(([name, detail]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <SecuritySection />

      <Suspense fallback={null}>
        <Warehouse3DExplorer />
      </Suspense>

      <section className="section location-section">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow">Chennai connectivity</span>
            <h2>Strategic location advantage</h2>
            <p>Locations in Puzhal and Manali connect warehouse operations with Chennai’s key logistics and industrial network.</p>
          </div>
          <div className="facility-highlights" data-gsap="stagger-group">
            {locationAdvantages.map(({ icon: Icon, title, detail }) => (
              <article key={title} data-gsap="stagger-item">
                <span className="icon-badge icon-badge--soft" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
          <p className="storage-note" data-gsap="fade-up">
            Infrastructure is suitable for container cargo and ODC support, subject to operational requirements.
          </p>
        </div>
      </section>

      <ContactCTA
        title="Ask about our warehouse infrastructure"
        description="Contact us to discuss your cargo handling, space and operational requirements."
        buttonText="Request a Warehouse Quotation"
      />
    </div>
  );
};

export default Infrastructure;
