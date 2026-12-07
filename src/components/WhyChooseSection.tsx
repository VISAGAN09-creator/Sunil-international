import { useRef } from "react";
import { Anchor, ArrowRight, Building2, CheckCircle2, Container, MapPin, Route, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { pickLiveWarehousePhoto } from "@/lib/warehousePhotos";

const pillars = [
  {
    title: "Over 16 years of operational experience",
    detail: "Practical familiarity with port-linked cargo, industrial goods, and disciplined warehouse turnaround.",
  },
  {
    title: "24/7 CCTV, burglar alarm & guarded premises",
    detail: "Continuous surveillance, on-site access monitoring, and systematic inward/outward documentation.",
  },
  {
    title: "Dedicated in-house supervision",
    detail: "Six shop-floor supervisors and 24 in-house labour personnel overseeing daily handling and bay discipline.",
  },
  {
    title: "Flexible storage periods & bay allocations",
    detail: "Short-term, long-term, and dedicated space allocations structured around seasonal or project volumes.",
  },
] as const;

const locationAdvantages = [
  { icon: Anchor, title: "Chennai Port", detail: "Direct connectivity for import and export flows." },
  { icon: Container, title: "Major CFS Hubs", detail: "Proximity supporting rapid container turnaround." },
  { icon: Building2, title: "Industrial Belts", detail: "Access to North Chennai manufacturing corridors." },
  { icon: Route, title: "Freight Arterials", detail: "Suitable for container cargo and ODC support." },
] as const;

const processSteps = [
  { title: "Share storage requirements", detail: "Specify cargo type, required square footage, and expected duration." },
  { title: "Review space availability", detail: "Our team matches covered or open-yard options at Puzhal or Manali." },
  { title: "Finalize terms & bay plan", detail: "Confirm handling workflows, documentation, and space allocation." },
  { title: "Begin operations", detail: "Schedule inbound trucks and start supervised cargo receiving." },
] as const;

const WhyChooseSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryAssets = usePublishedGalleryPhotos();
  const safetyPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    "si-covered-high-bay-lighting",
    "High-bay steel truss warehouse surveillance cameras and LED lighting at Sunil International",
    firebaseConfigured,
  );

  useGsapSectionAnimations(sectionRef, [galleryAssets.length]);

  return (
    <section
      ref={sectionRef}
      className="section why-choose-dark"
      id="why-choose-us"
      aria-labelledby="why-choose-h"
    >
      <div className="wrap">
        <div className="why-choose-top">
          <div className="why-choose-copy" data-gsap="fade-up">
            <span className="showcase-eyebrow">04 / TRUST &amp; LOCATION ADVANTAGE</span>
            <h2 id="why-choose-h">Built for commercial reliability in North Chennai.</h2>
            <p className="why-choose-lead">
              Importers, exporters, manufacturers, and 3PL partners rely on our Puzhal and Manali facilities for
              predictable cargo protection and port-connected operations.
            </p>
            <div className="location-pill-row">
              <span className="location-pill-dark">
                <MapPin size={15} aria-hidden="true" />
                Puzhal Village, Madhavaram
              </span>
              <span className="location-pill-dark">
                <MapPin size={15} aria-hidden="true" />
                Manali Industrial Belt
              </span>
            </div>

            <ul className="pillar-list-dark" data-gsap="stagger-group">
              {pillars.map((item) => (
                <li key={item.title} data-gsap="stagger-item">
                  <CheckCircle2 size={19} aria-hidden="true" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="why-choose-side" data-gsap="image-unmask">
            <figure className="why-choose-media">
              <ManagedImage
                path={safetyPhoto.storagePath}
                src={safetyPhoto.src}
                fallbackSrc="/frames/stills/still-04.jpg"
                width={960}
                height={640}
                alt={safetyPhoto.alt}
                loading="lazy"
                decoding="async"
              />
              <div className="why-choose-media__tag">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>CCTV SURVEILLANCE · GUARDED PREMISES · FLOOR SUPERVISORS</span>
              </div>
            </figure>

            <div className="process-panel-dark">
              <div className="process-panel-dark__head">
                <span>ONBOARDING WORKFLOW</span>
                <h3>How storage enquiries work</h3>
              </div>
              <ol className="process-steps-dark">
                {processSteps.map((step, index) => (
                  <li key={step.title}>
                    <span className="process-steps-dark__num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4>{step.title}</h4>
                      <p>{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Chennai Connectivity Bar */}
        <div className="location-strip-dark" data-gsap="stagger-group">
          {locationAdvantages.map(({ icon: Icon, title, detail }) => (
            <article className="location-strip-card" key={title} data-gsap="stagger-item">
              <Icon size={20} aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="why-choose-footer" data-gsap="fade-up">
          <Link className="btn-link btn-link--light" to="/infrastructure">
            <span>View full infrastructure specifications</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
