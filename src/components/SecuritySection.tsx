import { Cctv, ClipboardCheck, ShieldCheck } from "lucide-react";

const protections = [
  { icon: Cctv, title: "CCTV surveillance and burglar alarm", detail: "Security systems at the premises." },
  { icon: ShieldCheck, title: "Guarded premises", detail: "Security personnel support site security." },
  { icon: ClipboardCheck, title: "Cargo organization", detail: "Organized cargo storage and segregation." },
  { icon: ClipboardCheck, title: "Inward and outward records", detail: "Systematic cargo documentation." },
  { icon: ClipboardCheck, title: "Stock monitoring", detail: "Stock monitoring and inventory reporting." },
  { icon: ShieldCheck, title: "Experienced supervision", detail: "Six shop-floor supervisors and in-house operational personnel." },
];

const SecuritySection = () => (
  <section className="section infrastructure-section" id="infrastructure" aria-labelledby="infrastructure-h">
    <div className="wrap grid grid--top">
      <div className="span-5 infrastructure-copy">
        <div className="section-head">
          <h2 id="infrastructure-h">Safety and security</h2>
          <p>Security systems, organized cargo handling and systematic documentation support warehouse operations.</p>
        </div>
        <ul className="protection-list">
          {protections.map(({ icon: Icon, title, detail }) => (
            <li key={title}>
              <Icon aria-hidden="true" strokeWidth={1.7} />
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <figure className="security-photo span-6 start-7">
        <img
          src="/assets/img/photo-f196326408.jpg"
          srcSet="/assets/img/photo-f196326408-500.jpg 500w, /assets/img/photo-f196326408-960.jpg 960w, /assets/img/photo-f196326408.jpg 1280w"
          sizes="(max-width: 639px) 100vw, (max-width: 1279px) 80vw, 55vw"
          width={1280}
          height={962}
          alt="CCTV cameras mounted on an industrial building"
          loading="lazy"
          decoding="async"
          data-source="stand-in"
          data-subject="warehouse"
        />
        <figcaption>Licensed reference photograph, not company premises.</figcaption>
      </figure>
    </div>
  </section>
);

export default SecuritySection;
