import { CheckCircle2 } from "lucide-react";
import ContactCTA from "@/components/ContactCTA";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import ScrollReveal from "@/components/ScrollReveal";

const values = [
  ["Trust", "Building dependable long-term client relationships through consistent execution."],
  ["Integrity", "Conducting every commercial and operational engagement transparently."],
  ["Commitment", "Staying responsive to customer cargo schedules and space demands."],
  ["Safety", "Maintaining active premises security, CCTV oversight and orderly bay handling."],
  ["Efficiency", "Driving disciplined inward, storage and outward turnaround across all bays."],
  ["Customer Satisfaction", "Aligning storage arrangements around real supply chain requirements."],
] as const;

const partnerGroups = [
  "Importers and exporters managing port-linked containerised and break-bulk cargo",
  "Manufacturers and industrial traders requiring clean covered bays or open-yard storage",
  "Logistics companies and 3PL providers scaling flexible warehousing capacity in Chennai",
] as const;

const About = () => (
  <>
    <PageMeta
      title="About Sunil International | Chennai Public Warehouse"
      description="Learn about Sunil International Public Warehouse, a Chennai warehousing partner with over 16 years of logistics experience at Puzhal and Manali."
    />
    <PageBanner
      eyebrow="Company profile"
      title="About Sunil International"
      description="A dependable partner for your warehousing, storage and cargo-handling requirements in Chennai."
    />

    <section className="section about-profile">
      <div className="wrap about-profile__grid has-image">
        <ScrollReveal className="about-profile__copy">
          <span className="section-eyebrow">Over 16 years in logistics</span>
          <h2>Dependable infrastructure backed by operational discipline</h2>
          <p>
            Sunil International (Public Warehouse) is a Chennai-based warehousing and logistics service provider
            committed to reliable, efficient and cost-effective storage solutions.
          </p>
          <p>
            With over 16 years of logistics experience, we understand the daily importance of careful cargo handling,
            inventory accuracy, clean floor organization and timely dispatches.
          </p>
          <p>
            Operating from Puzhal and Manali, we work closely with importers, exporters, manufacturers, traders and
            third-party logistics (3PL) providers to structure practical storage solutions.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.08}>
          <figure className="about-profile__media media-frame">
            <img
              src="/images/warehouse/photo-24.webp"
              width={960}
              height={720}
              alt="Warehouse supervisor cabin and organized carton storage bays at Sunil International"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </ScrollReveal>
      </div>
    </section>

    <section className="section values-section">
      <div className="wrap">
        <div className="section-head">
          <span className="section-eyebrow">Purpose &amp; direction</span>
          <h2>Vision and mission</h2>
          <p>Grounded in operational excellence, cargo safety and transparent commercial relationships.</p>
        </div>
        <ScrollReveal>
          <div className="values-grid values-grid--vision">
            <article>
              <span className="eyebrow">Our vision</span>
              <h3>A trusted warehousing partner in South India</h3>
              <p>
                To become one of the most trusted and preferred warehousing and logistics partners in South India
                through operational excellence, customer satisfaction and continuous infrastructure development.
              </p>
            </article>
            <article>
              <span className="eyebrow">Our mission</span>
              <h3>Reliable, flexible and transparent warehousing</h3>
              <p>
                Deliver reliable and cost-effective warehousing solutions; maintain high standards of cargo safety and
                inventory management; provide flexible storage based on customer requirements; build long-term
                relationships through transparent business practices; and continually improve operational efficiency.
              </p>
            </article>
          </div>
        </ScrollReveal>
      </div>
    </section>

    <section className="section values-section values-section--plain">
      <div className="wrap">
        <div className="section-head">
          <span className="section-eyebrow">Principles</span>
          <h2>Core values</h2>
        </div>
        <ScrollReveal>
          <ul className="values-list">
            {values.map(([value, detail], index) => (
              <li key={value}>
                <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
                <h3>{value}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>

    <section className="section about-partners">
      <div className="wrap about-partners__inner">
        <div>
          <span className="section-eyebrow">Who we serve</span>
          <h2>Why businesses work with Sunil International</h2>
          <p>
            Approximately 100,000 sq. ft. of covered warehouse space in operation, open-yard storage and dedicated
            in-house teams enable smooth operations without third-party coordination friction.
          </p>
        </div>
        <ul className="about-checklist">
          {partnerGroups.map((item) => (
            <li key={item}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <ContactCTA
      title="Let’s build a better logistics partnership"
      description="Talk to our team about your cargo, space requirements and storage schedule in Chennai."
    />
  </>
);

export default About;
