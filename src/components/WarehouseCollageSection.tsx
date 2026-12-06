import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import "./WarehouseCollageSection.css";

interface CollageItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
}

const COLLAGE_STILLS: ReadonlyArray<CollageItem> = [
  {
    id: "still-01",
    src: "/frames/stills/still-01.jpg",
    title: "Entrance & Drum Staging",
    caption: "Inward blue industrial drums and palletized cartons staged at the bay entry.",
    alt: "Warehouse entrance aisle lined with blue drums and stacked cartons",
  },
  {
    id: "still-03",
    src: "/frames/stills/still-03.jpg",
    title: "OM DVX30 Forklift Fleet",
    caption: "In-house 3-ton forklift staged beside bulk drums and palletized sacks.",
    alt: "Yellow OM DVX30 forklift inside Sunil International covered warehouse",
  },
  {
    id: "still-05",
    src: "/frames/stills/still-05.jpg",
    title: "Clear-Span Bulk Bays",
    caption: "High-bay steel trusses and tall white bulk-sack stacks with wide aisles.",
    alt: "Wide high-bay covered warehouse interior with tall stacks of white cargo sacks",
  },
  {
    id: "still-04",
    src: "/frames/stills/still-04.jpg",
    title: "Timber Crates & Pallets",
    caption: "Heavy export crates alongside multi-tier palletized bagged cargo.",
    alt: "Wooden export crates and palletized bulk bags inside covered bay",
  },
  {
    id: "still-02",
    src: "/frames/stills/still-02.jpg",
    title: "Carton & Drum Aisle",
    caption: "Segregated aisles keeping carton consignments and drums accessible.",
    alt: "Main warehouse aisle flanked by stacked cartons leading to forklift bay",
  },
  {
    id: "still-06",
    src: "/frames/stills/still-06.jpg",
    title: "High-Volume Dispatch Hall",
    caption: "Disciplined floor layout supporting rapid inward and outward turnarounds.",
    alt: "High-clearance covered storage bay with cartons and pallet stacks",
  },
];

export default function WarehouseCollageSection() {
  const prefersReducedMotion = useReducedMotion();
  const canAnimate =
    !prefersReducedMotion &&
    typeof window !== "undefined" &&
    typeof IntersectionObserver !== "undefined";

  if (!canAnimate) {
    return <CollageLayout canAnimate={false} />;
  }
  return <AnimatedCollageSection />;
}

function AnimatedCollageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const yUp = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const yDown = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return <CollageLayout sectionRef={sectionRef} canAnimate yUp={yUp} yDown={yDown} />;
}

function CollageLayout({
  sectionRef,
  canAnimate,
  yUp,
  yDown,
}: {
  sectionRef?: React.RefObject<HTMLElement>;
  canAnimate: boolean;
  yUp?: ReturnType<typeof useTransform<number, number>>;
  yDown?: ReturnType<typeof useTransform<number, number>>;
}) {
  const [activeIndex, setActiveIndex] = useState(2);
  const [activeStill, setActiveStill] = useState<CollageItem | null>(null);

  const count = COLLAGE_STILLS.length;
  const prevIdx = (activeIndex - 1 + count) % count;
  const nextIdx = (activeIndex + 1) % count;
  const activeItem = COLLAGE_STILLS[activeIndex];

  const stepPrev = () => setActiveIndex((i) => (i - 1 + count) % count);
  const stepNext = () => setActiveIndex((i) => (i + 1) % count);

  return (
    <section
      ref={sectionRef}
      id="warehouse-collage"
      className="section wcs-section"
      aria-labelledby="wcs-heading"
    >
      <div className="wrap">
        {/* Part A: Light Editorial Split with Overlapping Tilted Real Stills (Ref 00:27) */}
        <div className="wcs-editorial-split">
          <div className="wcs-editorial-copy">
            <span className="section-eyebrow">OUR CHENNAI FACILITY</span>
            <h2 id="wcs-heading" className="wcs-condensed-title">
              PUZHAL &amp; MANALI
              <br />
              <span>PUBLIC WAREHOUSE</span>
            </h2>
            <p className="wcs-editorial-lead">
              Approx. 100,000 sq. ft. of covered storage and additional open-yard capacity in
              Chennai — serving importers, exporters, manufacturers, and 3PL companies with over 16
              years of operational discipline.
            </p>
            <div className="btn-row">
              <Link className="btn btn--primary btn--sm" to="/warehouse-facilities">
                <span>Explore facilities</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link className="btn btn--secondary btn--sm" to="/contact">
                Request a quotation
              </Link>
            </div>
          </div>

          <div className="wcs-overlap-stage">
            {canAnimate && yUp && yDown ? (
              <>
                <motion.figure className="wcs-overlap-card wcs-overlap-card--back" style={{ y: yDown }}>
                  <img
                    src="/frames/stills/still-05.jpg"
                    alt="Wide covered storage hall with bulk cargo stacks"
                    loading="lazy"
                  />
                </motion.figure>
                <motion.figure className="wcs-overlap-card wcs-overlap-card--front" style={{ y: yUp }}>
                  <img
                    src="/frames/stills/still-03.jpg"
                    alt="OM DVX30 industrial forklift beside blue storage drums"
                    loading="lazy"
                  />
                </motion.figure>
              </>
            ) : (
              <>
                <figure className="wcs-overlap-card wcs-overlap-card--back">
                  <img
                    src="/frames/stills/still-05.jpg"
                    alt="Wide covered storage hall with bulk cargo stacks"
                    loading="lazy"
                  />
                </figure>
                <figure className="wcs-overlap-card wcs-overlap-card--front">
                  <img
                    src="/frames/stills/still-03.jpg"
                    alt="OM DVX30 industrial forklift beside blue storage drums"
                    loading="lazy"
                  />
                </figure>
              </>
            )}
          </div>
        </div>

        {/* Part B: 3-Card Fanned Deck Carousel of Real Walkthrough Stills (Ref 00:31-00:33) */}
        <div className="wcs-deck-block">
          <div className="wcs-deck-stage" role="region" aria-label="Warehouse walkthrough stills deck">
            {[
              { item: COLLAGE_STILLS[prevIdx], roleClass: "is-prev", onClick: stepPrev },
              {
                item: activeItem,
                roleClass: "is-center",
                onClick: () => setActiveStill(activeItem),
              },
              { item: COLLAGE_STILLS[nextIdx], roleClass: "is-next", onClick: stepNext },
            ].map(({ item, roleClass, onClick }) => (
              <button
                key={`${item.id}-${roleClass}`}
                type="button"
                className={`wcs-deck-card ${roleClass}`}
                onClick={onClick}
                aria-label={
                  roleClass === "is-center"
                    ? `Inspect still: ${item.title}`
                    : `Show ${item.title}`
                }
              >
                <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
                {roleClass === "is-center" && (
                  <span className="wcs-zoom-chip" aria-hidden="true">
                    <Maximize2 size={15} />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="wcs-deck-footer">
            <div className="wcs-deck-caption">
              <strong>{activeItem.title}</strong>
              <span>{activeItem.caption}</span>
            </div>
            <div className="wcs-deck-controls">
              <span className="wcs-deck-counter">
                {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="wcs-deck-arrow"
                onClick={stepPrev}
                aria-label="Previous facility still"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="wcs-deck-arrow"
                onClick={stepNext}
                aria-label="Next facility still"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeStill && (
        <div
          className="wcs-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeStill.title}
          onClick={() => setActiveStill(null)}
        >
          <div className="wcs-modal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn btn--secondary btn--sm wcs-modal-close"
              onClick={() => setActiveStill(null)}
            >
              Close
            </button>
            <img src={activeStill.src} alt={activeStill.alt} />
            <div className="wcs-modal-meta">
              <h3>{activeStill.title}</h3>
              <p>{activeStill.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
