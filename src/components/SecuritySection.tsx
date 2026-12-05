import { ArrowRight, Cctv, ClipboardCheck, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const protections = [
  { icon: Cctv, title: "CCTV surveillance and burglar alarm", detail: "Continuous premises monitoring across storage bays and entry points." },
  { icon: ShieldCheck, title: "Guarded premises", detail: "Dedicated on-site security personnel managing access control." },
  { icon: ClipboardCheck, title: "Cargo organization", detail: "Floor-marked bays and clear segregation by client and lot." },
  { icon: ClipboardCheck, title: "Inward and outward records", detail: "Systematic cargo documentation on every receipt and dispatch." },
  { icon: ClipboardCheck, title: "Stock monitoring", detail: "Regular bay checks and structured inventory reporting." },
  { icon: Truck, title: "Dedicated truck bays & handling", detail: "Four forklifts, dedicated truck movement lanes and six shop-floor supervisors." },
] as const;

interface SecuritySectionProps {
  showLink?: boolean;
}

const SecuritySection = ({ showLink = false }: SecuritySectionProps) => (
  <section className="section infrastructure-section" id="infrastructure" aria-labelledby="infrastructure-h">
    <div className="wrap infrastructure-split">
      <ScrollReveal className="infrastructure-copy">
        <div className="section-head">
          <span className="section-eyebrow">Infrastructure &amp; safety</span>
          <h2 id="infrastructure-h">Disciplined premises security and material handling</h2>
          <p>
            Trained in-house teams, handling equipment and documented bay controls keep cargo protected throughout its
            storage cycle.
          </p>
        </div>
        <ul className="protection-list">
          {protections.map(({ icon: Icon, title, detail }) => (
            <li key={title}>
              <span className="icon-badge icon-badge--soft" aria-hidden="true">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ul>
        {showLink && (
          <Link className="btn-link infrastructure-link" to="/infrastructure">
            <span>View full infrastructure specifications</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </ScrollReveal>
      <ScrollReveal className="infrastructure-media" delay={0.08}>
        <figure className="media-frame">
          <img
            src="/images/warehouse/photo-10.webp"
            width={960}
            height={720}
            alt="High-bay steel truss warehouse ceiling equipped with LED lighting and CCTV surveillance cameras"
            loading="lazy"
            decoding="async"
            data-source="company"
            data-subject="warehouse"
          />
        </figure>
      </ScrollReveal>
    </div>
  </section>
);

export default SecuritySection;
