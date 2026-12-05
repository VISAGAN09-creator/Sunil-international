import { CheckCircle2 } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const pillars = [
  {
    title: "Over 16 years of operational experience",
    detail: "Practical familiarity with port-linked cargo, industrial goods and disciplined warehouse turnaround.",
  },
  {
    title: "Flexible storage periods & space",
    detail: "Short-term, long-term and dedicated space allocations adjusted to seasonal or project volumes.",
  },
  {
    title: "Dedicated in-house supervision",
    detail: "Six shop-floor supervisors and 24 in-house labour personnel overseeing daily handling and bay discipline.",
  },
  {
    title: "Transparent inventory documentation",
    detail: "Accurate inward and outward registers, lot segregation and timely stock reporting.",
  },
] as const;

const processSteps = [
  { title: "Share storage requirements", detail: "Specify cargo type, required square footage and expected duration." },
  { title: "Review space availability", detail: "Our team matches covered or open-yard options at Puzhal or Manali." },
  { title: "Finalize terms & bay plan", detail: "Confirm handling workflows, documentation and space allocation." },
  { title: "Begin operations", detail: "Schedule inbound trucks and start supervised cargo receiving." },
] as const;

const WhyChooseSection = () => (
  <section className="section why-choose-section" id="why-choose-us" aria-labelledby="why-choose-h">
    <div className="wrap">
      <div className="why-choose-layout">
        <ScrollReveal className="why-choose-pillars">
          <div className="section-head">
            <span className="section-eyebrow">Why Sunil International</span>
            <h2 id="why-choose-h">Built for commercial reliability</h2>
            <p>
              Importers, exporters, manufacturers and 3PL partners rely on our Chennai facilities for predictable
              operations.
            </p>
          </div>
          <ul className="pillar-list">
            {pillars.map((item) => (
              <li key={item.title}>
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal className="process-panel" delay={0.08}>
          <span className="section-eyebrow">Onboarding flow</span>
          <h3>How storage enquiries work</h3>
          <ol className="process-steps">
            {processSteps.map((step, index) => (
              <li key={step.title}>
                <span className="process-step__num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4>{step.title}</h4>
                  <p>{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </ScrollReveal>
      </div>
    </div>
  </section>
);

export default WhyChooseSection;
