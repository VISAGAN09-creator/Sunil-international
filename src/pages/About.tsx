import { useRef } from "react";
import { CheckCircle2, Eye, Target } from "lucide-react";
import ContactCTA from "@/components/ContactCTA";
import FlipCard from "@/components/FlipCard";
import ManagedImage from "@/components/ManagedImage";
import PageBanner from "@/components/PageBanner";
import PageMeta from "@/components/PageMeta";
import WordFade from "@/components/WordFade";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { pickFeatureIcon } from "@/lib/icons";
import { pickLiveWarehousePhoto } from "@/lib/warehousePhotos";

const values = [
  ["Trust", "Building dependable long-term client relationships through consistent execution."],
  ["Integrity", "Conducting every commercial and operational engagement transparently."],
  ["Commitment", "Staying responsive to customer cargo schedules and space demands."],
  ["Safety", "Maintaining active premises security, CCTV oversight and orderly bay handling."],
  ["Efficiency", "Driving disciplined inward, storage and outward turnaround across all bays."],
  ["Customer satisfaction", "Aligning storage arrangements around real supply chain requirements."],
] as const;

const partnerGroups = [
  "Importers and exporters managing port-linked containerised and break-bulk cargo",
  "Manufacturers and industrial traders requiring clean covered bays or open-yard storage",
  "Logistics companies and 3PL providers scaling flexible warehousing capacity in Chennai",
] as const;

const About = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const galleryAssets = usePublishedGalleryPhotos();
  const profilePhoto = pickLiveWarehousePhoto(
    galleryAssets,
    "si-ops-office-bay",
    "Warehouse supervisor cabin and organized carton storage bays at Sunil International",
    firebaseConfigured,
  );

  useGsapSectionAnimations(pageRef, [galleryAssets.length]);

  return (
    <div ref={pageRef}>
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
          <div className="about-profile__copy" data-gsap="fade-up">
            <span className="section-eyebrow">Over 16 years in logistics</span>
            <h2>
              <WordFade text="Dependable infrastructure backed by operational discipline" />
            </h2>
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
          </div>
          <div data-gsap="image-unmask">
            <figure className="about-profile__media media-frame">
              <ManagedImage
                path={profilePhoto.storagePath}
                src={profilePhoto.src}
                fallbackSrc="/frames/stills/still-06.jpg"
                width={960}
                height={720}
                alt={profilePhoto.alt}
                loading="eager"
                decoding="async"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section values-section values-section--dark">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow section-eyebrow--light">Purpose &amp; direction</span>
            <h2>
              <WordFade text="Vision and mission" />
            </h2>
            <p>Grounded in operational excellence, cargo safety and transparent commercial relationships.</p>
          </div>
          <div className="flip-grid flip-grid--vision" data-gsap="stagger-group">
            <FlipCard
              as="article"
              theme="dark"
              indexLabel="01"
              eyebrow="Our vision"
              icon={Eye}
              title="A trusted warehousing partner in South India"
              description="To become one of the most trusted and preferred warehousing and logistics partners in South India through operational excellence, customer satisfaction and continuous infrastructure development."
              ctaHref="/warehouse-facilities"
              ctaLabel="Explore our facilities"
            />
            <FlipCard
              as="article"
              theme="dark"
              indexLabel="02"
              eyebrow="Our mission"
              icon={Target}
              title="Reliable, flexible and transparent warehousing"
              description="Deliver reliable and cost-effective warehousing solutions; maintain high standards of cargo safety and inventory management; provide flexible storage based on customer requirements; build long-term relationships through transparent business practices; and continually improve operational efficiency."
              ctaHref="/contact"
              ctaLabel="Partner with us"
            />
          </div>
        </div>
      </section>

      <section className="section values-section values-section--plain">
        <div className="wrap">
          <div className="section-head" data-gsap="fade-up">
            <span className="section-eyebrow">Principles</span>
            <h2>
              <WordFade text="Core values" />
            </h2>
          </div>
          <ul className="flip-grid flip-grid--values" data-gsap="stagger-group">
            {values.map(([value, detail], index) => (
              <FlipCard
                key={value}
                as="li"
                theme="light"
                indexLabel={String(index + 1).padStart(2, "0")}
                eyebrow="Core principle"
                icon={pickFeatureIcon(value)}
                title={value}
                description={detail}
                ctaHref="/contact"
                ctaLabel="Discuss your cargo"
              />
            ))}
          </ul>
        </div>
      </section>

      <section className="section about-partners">
        <div className="wrap about-partners__inner">
          <div data-gsap="fade-up">
            <span className="section-eyebrow">Who we serve</span>
            <h2>Why businesses work with Sunil International</h2>
            <p>
              Approximately 100,000 sq. ft. of covered warehouse space in operation, open-yard storage and dedicated
              in-house teams enable smooth operations without third-party coordination friction.
            </p>
          </div>
          <ul className="about-checklist" data-gsap="fade-up">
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
        buttonText="Request a Warehouse Quotation"
      />
    </div>
  );
};

export default About;
