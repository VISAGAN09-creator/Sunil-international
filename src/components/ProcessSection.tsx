const steps = [
  ["Share storage needs", "Describe the goods, area and expected storage period."],
  ["Review available space", "Discuss suitable storage options and availability."],
  ["Confirm arrangements", "Agree on the space and storage requirements."],
  ["Arrange the start", "Coordinate when storage begins."],
];

const ProcessSection = () => (
  <section className="section process-section" id="process" aria-labelledby="process-h">
    <div className="wrap">
      <div className="section-head">
        <h2 id="process-h">How storage enquiries work</h2>
        <p>Share the information needed to discuss warehouse space for your goods.</p>
      </div>
      <ol className="grid process-grid">
        {steps.map(([title, detail], index) => (
          <li className="span-3" key={title}>
            <span className="process-step__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h3>{title}</h3>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default ProcessSection;
