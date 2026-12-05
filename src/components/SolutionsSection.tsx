import { ArrowRight, Boxes, Container, Layers, ShieldCheck, Warehouse } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const solutions = [
  {
    icon: Warehouse,
    title: "General Storage",
    detail: "Organized covered bays for raw materials, finished goods and packaged industrial products.",
  },
  {
    icon: Layers,
    title: "Bulk Cargo Storage",
    detail: "Floor-marked bays engineered for high-volume bulk bags, drums and commodity stacks.",
  },
  {
    icon: Container,
    title: "Container Cargo Storage",
    detail: "Receiving, de-stuffing, stuffing and storage support for import and export containers.",
  },
  {
    icon: ShieldCheck,
    title: "Dedicated Warehouse Space",
    detail: "Custom-allocated storage zones structured around your inventory volume and dispatch cadence.",
  },
  {
    icon: Boxes,
    title: "Open Yard Storage",
    detail: "Paved outdoor hardstand lanes for oversized cargo and suitable industrial materials.",
  },
] as const;

const SolutionsSection = () => (
  <section className="section solutions-section" id="solutions" aria-labelledby="solutions-h">
    <div className="wrap">
      <div className="section-head section-head--split">
        <div>
          <span className="section-eyebrow">Storage solutions</span>
          <h2 id="solutions-h">Flexible warehousing tailored to your cargo profile</h2>
        </div>
        <Link className="btn-link" to="/warehouse-facilities">
          <span>Explore warehouse facilities</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ScrollReveal>
        <div className="solutions-grid">
          {solutions.map(({ icon: Icon, title, detail }) => (
            <article className="solution-card" key={title}>
              <span className="icon-badge" aria-hidden="true">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
      </ScrollReveal>
    </div>
  </section>
);

export default SolutionsSection;
