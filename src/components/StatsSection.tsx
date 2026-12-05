import AnimatedCounter from "@/components/AnimatedCounter";
import ScrollReveal from "@/components/ScrollReveal";

const stats = [
  { prefix: "~", end: 100000, suffix: " sq. ft.", label: "Covered Warehouse Capacity", detail: "In operation across Chennai" },
  { prefix: "", end: 16, suffix: "+ yrs", label: "Logistics Experience", detail: "Serving trade and industry" },
  { prefix: "", end: 4, suffix: "", label: "Industrial Forklifts", detail: "Dedicated material-handling fleet" },
  { prefix: "", end: 24, suffix: "", label: "In-house Labour Personnel", detail: "Trained cargo-handling staff" },
  { prefix: "", end: 6, suffix: "", label: "Shop-floor Supervisors", detail: "Active bay & inventory oversight" },
] as const;

const StatsSection = () => (
  <section className="section stats-band" aria-labelledby="stats-h">
    <div className="wrap">
      <div className="stats-band__head">
        <span className="section-eyebrow section-eyebrow--light">Operational scale</span>
        <h2 id="stats-h">Verified capacity, equipment and on-floor teams</h2>
      </div>
      <ScrollReveal>
        <dl className="stats-band__grid">
          {stats.map((item) => (
            <div className="stats-band__item" key={item.label}>
              <dt>{item.label}</dt>
              <dd className="stats-band__value">
                <AnimatedCounter end={item.end} prefix={item.prefix} suffix={item.suffix} />
              </dd>
              <dd className="stats-band__detail">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </ScrollReveal>
    </div>
  </section>
);

export default StatsSection;
