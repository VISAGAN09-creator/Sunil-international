import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AnimatedCounter from "@/components/AnimatedCounter";
import FlipCard from "@/components/FlipCard";
import ManagedImage from "@/components/ManagedImage";
import WordFade from "@/components/WordFade";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { pickFeatureIcon } from "@/lib/icons";
import { pickLiveWarehousePhoto } from "@/lib/warehousePhotos";
import "./StorageFacilitiesSection.css";

interface StorageFacilityItem {
  code: string;
  tag: string;
  title: string;
  description: string;
  photoId: string;
  fallbackSrc: string;
  alt: string;
}

const STORAGE_FACILITIES: ReadonlyArray<StorageFacilityItem> = [
  {
    code: "01",
    tag: "COVERED BAYS",
    title: "General Storage",
    description:
      "Weather-protected indoor bays with painted floor zone markings for raw materials, finished goods, and packaged commercial consignments.",
    photoId: "si-covered-main-hall",
    fallbackSrc: "/images/warehouse/photo-00.png",
    alt: "Organized indoor general storage bays at Sunil International Public Warehouse",
  },
  {
    code: "02",
    tag: "HIGH VOLUME",
    title: "Bulk Cargo Storage",
    description:
      "Dedicated high-clearance bays configured for bulk polymer sacks, FIBC jumbo bags, closed-head steel drums, and heavy industrial lots.",
    photoId: "si-bulk-polymer-bays",
    fallbackSrc: "/frames/stills/still-05.jpg",
    alt: "Bulk bagged cargo neatly stacked across covered warehouse bays",
  },
  {
    code: "03",
    tag: "IMPORT & EXPORT",
    title: "Container Cargo Storage",
    description:
      "Direct container de-stuffing, stuffing, tally verification, and organized floor staging linked to Chennai Port and nearby CFS hubs.",
    photoId: "si-covered-wooden-crates",
    fallbackSrc: "/frames/stills/still-04.jpg",
    alt: "De-stuffed timber export crates and palletized container cargo inside covered bay",
  },
  {
    code: "04",
    tag: "TAILORED ZONES",
    title: "Dedicated Warehouse Space",
    description:
      "Custom-allocated storage areas and inventory segregation tailored around recurring commercial volumes and client dispatch schedules.",
    photoId: "si-ops-office-bay",
    fallbackSrc: "/frames/stills/still-06.jpg",
    alt: "Dedicated floor supervisor bay and segregated storage blocks",
  },
  {
    code: "05",
    tag: "OUTDOOR HARDSTAND",
    title: "Open Yard Storage",
    description:
      "Additional paved exterior yard facilities at Puzhal and Manali accommodating oversized industrial consignments and open-air cargo.",
    photoId: "si-exterior-ramp-entry",
    fallbackSrc: "/frames/stills/still-01.jpg",
    alt: "Exterior loading ramp and paved compound yard lane at Sunil International",
  },
];

const CORE_CAPABILITIES = [
  ["General warehousing and storage", "Covered storage arrangements for commercial and industrial goods."],
  ["Cargo inward and outward management", "Systematic receiving, bay allocation, and dispatch documentation."],
  ["Container de-stuffing and stuffing", "Container cargo handling support aligned to operational requirements."],
  ["Cross docking", "Direct cargo transfer between inbound and outbound vehicles."],
  ["Palletization", "Unitized pallet preparation and wrapping for suitable cargo."],
  ["Break-bulk conversion", "Segregation and conversion of bulk consignments into dispatch lots."],
  ["Loading and unloading", "Dock-level and ground-level loading with forklifts and handling teams."],
  ["Stock rework and inventory management", "Lot rework, stock verification, and regular inventory reporting."],
  ["Dedicated warehouse solutions", "Space and service models tailored around your supply chain."],
] as const;

const VERIFIED_STATS = [
  { prefix: "~", end: 100000, suffix: " sq. ft.", label: "Covered Warehouse Capacity", detail: "In operation across Chennai" },
  { prefix: "", end: 16, suffix: "+ yrs", label: "Logistics Experience", detail: "Serving trade and industry" },
  { prefix: "", end: 4, suffix: "", label: "Industrial Forklifts", detail: "In-house handling fleet" },
  { prefix: "", end: 24, suffix: "", label: "In-House Personnel", detail: "Trained cargo-handling crew" },
  { prefix: "", end: 6, suffix: "", label: "Shop-Floor Supervisors", detail: "Active bay & stock oversight" },
] as const;

export default function StorageFacilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const galleryAssets = usePublishedGalleryPhotos();

  useGsapSectionAnimations(sectionRef, [galleryAssets.length]);

  const activeFacility = STORAGE_FACILITIES[activeIndex] ?? STORAGE_FACILITIES[0];
  const resolvedPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    activeFacility.photoId,
    activeFacility.alt,
    firebaseConfigured,
  );

  return (
    <section
      ref={sectionRef}
      className="section facilities-editorial"
      id="solutions"
      aria-labelledby="facilities-editorial-h"
    >
      {/* Verified Operational Capacity Ledger */}
      <div className="facilities-stats-strip">
        <div className="wrap">
          <dl className="facilities-stats-grid" data-gsap="stagger-group">
            {VERIFIED_STATS.map((item) => (
              <div className="facilities-stat" key={item.label} data-gsap="stagger-item">
                <dt>{item.label}</dt>
                <dd className="facilities-stat__value">
                  <AnimatedCounter end={item.end} prefix={item.prefix} suffix={item.suffix} />
                </dd>
                <dd className="facilities-stat__detail">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Editorial Storage Facilities Interactive Showcase */}
      <div className="wrap facilities-editorial__body">
        <div className="facilities-editorial__head" data-gsap="fade-up">
          <div>
            <span className="section-eyebrow">03 / STORAGE FACILITIES</span>
            <h2 id="facilities-editorial-h">
              <WordFade text="Five storage solutions engineered for operational discipline." />
            </h2>
          </div>
          <Link className="btn-link" to="/warehouse-facilities">
            <span>Explore all warehouse facilities</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="facilities-interactive">
          <div className="facilities-rows" role="tablist" aria-label="Storage facility types">
            {STORAGE_FACILITIES.map((facility, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={facility.code}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`facility-row${selected ? " is-active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className="facility-row__code">{facility.code}</span>
                  <div className="facility-row__copy">
                    <div className="facility-row__top">
                      <h3>{facility.title}</h3>
                      <span className="facility-row__tag">{facility.tag}</span>
                    </div>
                    <p>{facility.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="facilities-stage" data-gsap="image-unmask">
            <figure className="facilities-stage__figure">
              <ManagedImage
                path={resolvedPhoto.storagePath}
                src={resolvedPhoto.src}
                fallbackSrc={activeFacility.fallbackSrc}
                alt={resolvedPhoto.alt}
                loading="eager"
              />
              <div className="facilities-stage__badge">
                <span>
                  {activeFacility.code} · {activeFacility.tag}
                </span>
                <strong>{activeFacility.title}</strong>
              </div>
            </figure>
          </div>
        </div>

        {/* 9 Core Cargo-Handling Capabilities Architectural Flip Grid */}
        <div className="capabilities-ledger" data-gsap="fade-up">
          <div className="capabilities-ledger__head">
            <h3>Core warehousing &amp; cargo-handling operations</h3>
            <p>Nine integrated on-site capabilities available across short-term, long-term, and dedicated space plans.</p>
          </div>
          <ol className="flip-grid flip-grid--services" data-gsap="stagger-group">
            {CORE_CAPABILITIES.map(([title, detail], index) => (
              <FlipCard
                key={title}
                as="li"
                headingLevel={4}
                theme="light"
                indexLabel={String(index + 1).padStart(2, "0")}
                eyebrow="KEY SERVICE"
                icon={pickFeatureIcon(title)}
                title={title}
                description={detail}
                ctaHref="/contact"
                ctaLabel="Request quotation"
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
