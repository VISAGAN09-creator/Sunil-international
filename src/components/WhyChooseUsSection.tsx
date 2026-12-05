import { Anchor, Building2, Container, MapPin, Route } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const reasons = [
  { icon: Anchor, title: "Chennai Port connectivity", detail: "Direct access for import and export consignments moving through Chennai Port." },
  { icon: Container, title: "CFS proximity", detail: "Close to major Container Freight Stations for faster container de-stuffing and turnaround." },
  { icon: Building2, title: "Industrial hubs", detail: "Convenient reach to North Chennai manufacturing belts and commercial corridors." },
  { icon: Route, title: "Major road networks", detail: "Located along Puzhal and Manali arterial routes for heavy freight and ODC support." },
] as const;

const WhyChooseUsSection = () => (
  <section className="section why-section" id="why-us" aria-labelledby="why-us-heading">
    <div className="wrap">
      <div className="why-layout">
        <ScrollReveal className="why-intro">
          <span className="section-eyebrow">Location advantage</span>
          <h2 id="why-us-heading">Strategically positioned in Puzhal &amp; Manali, Chennai</h2>
          <p>
            Our dual North Chennai locations connect warehouse storage directly to port gates, Container Freight Stations
            and industrial transport corridors.
          </p>
          <div className="location-pill-row">
            <span className="location-pill">
              <MapPin size={15} aria-hidden="true" />
              Puzhal Village, Madhavaram
            </span>
            <span className="location-pill">
              <MapPin size={15} aria-hidden="true" />
              Manali Industrial Belt
            </span>
          </div>
        </ScrollReveal>
        <ScrollReveal className="why-cards-wrap" delay={0.08}>
          <dl className="reason-grid">
            {reasons.map(({ icon: Icon, title, detail }) => (
              <div className="reason" key={title}>
                <dt>
                  <span className="icon-badge icon-badge--soft" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span>{title}</span>
                </dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>
    </div>
  </section>
);

export default WhyChooseUsSection;
