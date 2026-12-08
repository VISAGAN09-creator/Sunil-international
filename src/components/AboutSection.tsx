import { useRef } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import WordFade from "@/components/WordFade";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { pickLiveWarehousePhoto } from "@/lib/warehousePhotos";

const audiencePoints = [
  "Importers and exporters handling port-bound and containerised cargo",
  "Manufacturers and industrial traders needing organized covered storage",
  "Third-party logistics (3PL) providers seeking flexible capacity in Chennai",
];

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryAssets = usePublishedGalleryPhotos();
  const introPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    "si-ops-office-bay",
    "Warehouse floor supervisor cabin overlooking neatly stacked cartons at Sunil International",
    firebaseConfigured,
  );

  useGsapSectionAnimations(sectionRef, [galleryAssets.length]);

  return (
    <section ref={sectionRef} className="section about-section" id="about" aria-labelledby="about-h">
      <div className="wrap about-split">
        <div className="about-split__copy" data-gsap="fade-up">
          <span className="section-eyebrow">01 / COMPANY INTRODUCTION</span>
          <h2 id="about-h">
            <WordFade text="Dependable warehousing built around Chennai’s supply chains" />
          </h2>
          <p className="about-statement">
            Sunil International (Public Warehouse) brings over 16 years of hands-on logistics experience to commercial
            storage and cargo handling in Chennai.
          </p>
          <p className="about-body">
            Operating from Puzhal and Manali, our facilities combine approximately 100,000 sq. ft. of covered bays,
            additional open-yard storage, and trained in-house handling teams so your goods stay protected, accurately
            documented, and ready for dispatch.
          </p>
          <ul className="about-checklist">
            {audiencePoints.map((point) => (
              <li key={point}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Link className="btn-link" to="/about">
            <span>About the company</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="about-split__media" data-gsap="image-unmask">
          <figure className="media-frame about-media-frame">
            <ManagedImage
              path={introPhoto.storagePath}
              src={introPhoto.src}
              fallbackSrc="/frames/stills/still-06.jpg"
              width={960}
              height={720}
              alt={introPhoto.alt}
              loading="lazy"
              decoding="async"
              data-gsap="parallax-img"
            />
            <div className="about-media-tag" aria-hidden="true">
              <span>PUZHAL &amp; MANALI</span>
              <strong>16+ YEARS IN CHENNAI</strong>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
