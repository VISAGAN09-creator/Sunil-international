const reasons = [
  ["Chennai Port", "Convenient connectivity to Chennai Port."],
  ["Container Freight Stations", "Proximity to major CFS locations."],
  ["Industrial hubs", "Connectivity to industrial and manufacturing hubs."],
  ["Road networks", "Access to major road and transport networks."],
];

const WhyChooseUsSection = () => (
  <section className="section why-section" id="why-us" aria-labelledby="why-us-heading">
    <div className="wrap">
      <div className="grid why-layout">
        <div className="section-head span-4">
          <h2 id="why-us-heading">A Chennai location advantage</h2>
          <p>Our Puzhal and Manali locations connect warehouse operations with key logistics and business areas.</p>
        </div>
        <dl className="grid reason-grid span-8">
          {reasons.map(([title, detail]) => (
            <div className="reason span-6" key={title}>
              <dt>{title}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

export default WhyChooseUsSection;
