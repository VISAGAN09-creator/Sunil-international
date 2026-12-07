import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import WordFade from "@/components/WordFade";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { localFallbackPhotoFor, pickLiveWarehousePhoto } from "@/lib/warehousePhotos";
import "./WarehouseShowcaseSection.css";

const SHOWCASE_FRAMES = [
  {
    code: "01",
    label: "COVERED STORAGE",
    title: "Clear-Span Covered Bays",
    description:
      "High-clearance steel-truss halls with floor-marked storage zones supporting boxed goods, bulk sacks, and palletized inventory.",
    photoId: "si-covered-main-hall",
    fallbackSrc: "/images/warehouse/photo-00.png",
    alt: "Clear-span covered warehouse bay with painted floor zone markings at Sunil International",
  },
  {
    code: "02",
    label: "BULK CAPACITY",
    title: "High-Bay Cargo Stacking",
    description:
      "Segregated storage aisles engineered for polymer sacks, industrial drums, timber crates, and high-volume commercial consignments.",
    photoId: "si-bulk-polymer-bays",
    fallbackSrc: "/frames/stills/still-05.jpg",
    alt: "High-bay warehouse interior neatly stacked with white bulk cargo sacks",
  },
  {
    code: "03",
    label: "MATERIAL HANDLING",
    title: "In-House Forklift Fleet",
    description:
      "Four dedicated industrial forklifts operated by 24 in-house handling personnel under 6 experienced shop-floor supervisors.",
    photoId: "si-forklift-bay-handling",
    fallbackSrc: "/frames/stills/still-03.jpg",
    alt: "Industrial forklift operating inside Sunil International covered warehouse",
  },
  {
    code: "04",
    label: "DOCK & OPEN YARD",
    title: "Loading Bays & Yard Apron",
    description:
      "Raised concrete loading docks, protective bay canopies, and paved open-yard hardstand lanes for smooth truck maneuvering.",
    photoId: "si-dock-bay-1",
    fallbackSrc: "/frames/stills/still-01.jpg",
    alt: "Warehouse loading bay and cargo staging aisle at Sunil International",
  },
] as const;

export default function WarehouseShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryAssets = usePublishedGalleryPhotos();

  useGsapSectionAnimations(sectionRef, [galleryAssets.length]);

  const leadFrame = SHOWCASE_FRAMES[0];
  const leadPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    leadFrame.photoId,
    leadFrame.alt,
    firebaseConfigured,
  );

  return (
    <section
      ref={sectionRef}
      className="section showcase-section"
      id="showcase"
      aria-labelledby="showcase-heading"
    >
      <div className="wrap">
        <div className="showcase-head" data-gsap="fade-up">
          <div>
            <span className="showcase-eyebrow">02 / FACILITY ARCHITECTURE</span>
            <h2 id="showcase-heading">
              <WordFade text="Built for heavy-duty industrial storage." />
            </h2>
          </div>
          <p className="showcase-lead">
            Covering Puzhal and Manali in North Chennai with covered clear-span bays, open-yard space,
            and dedicated cargo-handling teams.
          </p>
        </div>

        {/* Full-Width Architectural Panorama Frame */}
        <article className="showcase-feature" data-gsap="image-unmask">
          <div className="showcase-feature__media">
            <ManagedImage
              path={leadPhoto.storagePath}
              src={leadPhoto.src}
              fallbackSrc={leadFrame.fallbackSrc}
              alt={leadPhoto.alt}
              loading="eager"
              data-gsap="parallax-img"
            />
            <div className="showcase-feature__scrim" aria-hidden="true" />
          </div>
          <div className="showcase-feature__overlay">
            <span className="showcase-index">
              {leadFrame.code} — {leadFrame.label}
            </span>
            <div className="showcase-feature__bottom">
              <div>
                <h3>{leadFrame.title}</h3>
                <p>{leadFrame.description}</p>
              </div>
              <Link className="btn btn--primary" to="/infrastructure">
                <span>Inspect infrastructure</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>

        {/* Alternating Editorial Photographic Grid */}
        <div className="showcase-grid" data-gsap="stagger-group">
          {SHOWCASE_FRAMES.slice(1).map((item, idx) => {
            const photo = pickLiveWarehousePhoto(
              galleryAssets,
              item.photoId,
              item.alt,
              firebaseConfigured,
            );
            return (
              <article
                className={`showcase-card${idx === 0 ? " showcase-card--tall" : ""}`}
                key={item.code}
                data-gsap="stagger-item"
              >
                <div className="showcase-card__media" data-gsap="image-unmask">
                  <ManagedImage
                    path={photo.storagePath}
                    src={photo.src}
                    fallbackSrc={item.fallbackSrc || localFallbackPhotoFor(item.photoId, idx + 1)}
                    alt={photo.alt}
                    loading="lazy"
                  />
                  <div className="showcase-card__scrim" aria-hidden="true" />
                  <span className="showcase-index showcase-index--corner">
                    {item.code} / {item.label}
                  </span>
                </div>
                <div className="showcase-card__body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
