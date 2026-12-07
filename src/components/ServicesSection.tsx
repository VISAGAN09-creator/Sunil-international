import { useRef } from "react";
import { ArrowRight, Boxes, ClipboardList, Container, Forklift, Layers, PackageCheck, RefreshCw, Truck, Warehouse } from "lucide-react";
import { Link } from "react-router-dom";
import ManagedImage from "@/components/ManagedImage";
import { usePublishedGalleryPhotos } from "@/hooks/useGalleryAssets";
import { useGsapSectionAnimations } from "@/lib/animations";
import { firebaseConfigured } from "@/lib/firebase";
import { pickLiveWarehousePhoto } from "@/lib/warehousePhotos";

const facilities = [
  {
    icon: Warehouse,
    tag: "Covered Bays",
    title: "General Storage",
    detail: "Organized indoor storage for raw materials, finished goods and industrial products.",
  },
  {
    icon: Layers,
    tag: "High Volume",
    title: "Bulk Cargo Storage",
    detail: "Dedicated floor-marked bays for bulk bags, drums and large-volume material handling.",
  },
  {
    icon: Container,
    tag: "Import & Export",
    title: "Container Cargo Storage",
    detail: "De-stuffing, stuffing and organized storage support for containerised cargo.",
  },
  {
    icon: ClipboardList,
    tag: "Tailored Zones",
    title: "Dedicated Warehouse Space",
    detail: "Customized storage allocations based on client volume and operational workflows.",
  },
  {
    icon: Truck,
    tag: "Outdoor Hardstand",
    title: "Open Yard Storage",
    detail: "Paved exterior yard space for suitable industrial materials and oversized cargo.",
  },
] as const;

const keyServices = [
  { icon: Warehouse, title: "General warehousing and storage", detail: "Covered storage arrangements for commercial and industrial goods." },
  { icon: ClipboardList, title: "Cargo inward and outward management", detail: "Systematic receiving, bay allocation and dispatch documentation." },
  { icon: Container, title: "Container de-stuffing and stuffing", detail: "Container cargo handling support aligned to operational requirements." },
  { icon: RefreshCw, title: "Cross docking", detail: "Direct cargo transfer between inbound and outbound vehicles." },
  { icon: Boxes, title: "Palletization", detail: "Unitized pallet preparation and wrapping for suitable cargo." },
  { icon: Layers, title: "Break-bulk conversion", detail: "Segregation and conversion of bulk consignments into dispatch lots." },
  { icon: Forklift, title: "Loading and unloading", detail: "Dock-level and ground-level loading with forklifts and handling teams." },
  { icon: PackageCheck, title: "Stock rework and inventory management", detail: "Lot rework, stock verification and regular inventory reporting." },
  { icon: Truck, title: "Dedicated and customized warehouse solutions", detail: "Space and service models tailored around your supply chain." },
] as const;

interface ServicesSectionProps {
  preview?: boolean;
  heading?: string;
}

const ServicesSection = ({ preview = false, heading = "Warehouse facilities & cargo handling" }: ServicesSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryAssets = usePublishedGalleryPhotos();

  const coveredPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    "si-covered-bay-north",
    "Clear-span steel-truss covered warehouse bay with dock shutters at Sunil International",
    firebaseConfigured,
  );
  const yardPhoto = pickLiveWarehousePhoto(
    galleryAssets,
    "si-exterior-ramp-entry",
    "Paved open-yard compound and concrete loading ramp apron at Sunil International",
    firebaseConfigured,
  );

  useGsapSectionAnimations(sectionRef, [preview, galleryAssets.length]);

  return (
    <section
      ref={sectionRef}
      className={`section facilities-section${preview ? " facilities-section--preview" : ""}`}
      id="facilities"
      aria-labelledby="facilities-h"
    >
      <div className="wrap">
        <div className="section-head section-head--split facilities-head" data-gsap="fade-up">
          <div>
            <span className="section-eyebrow">{preview ? "Handling capabilities" : "Storage categories"}</span>
            <h2 id="facilities-h">{heading}</h2>
            <p>
              {preview
                ? "Nine core warehousing and cargo-handling services supporting commercial operations in Chennai."
                : "Approximately 100,000 sq. ft. of covered warehouse space in operation, complemented by open-yard storage at Puzhal and Manali."}
            </p>
          </div>
          {preview && (
            <Link className="btn-link" to="/warehouse-facilities">
              <span>Explore all warehouse facilities</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>

        {preview ? (
          <div className="facility-preview-grid" data-gsap="stagger-group">
            {keyServices.map(({ icon: Icon, title, detail }, index) => (
              <article className="service-card" key={title} data-gsap="stagger-item">
                <div className="service-card__top">
                  <span className="icon-badge icon-badge--soft" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="service-card__num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="facilities-split">
            <div className="facilities-split__list" data-gsap="fade-up">
              <ul className="solution-rows">
                {facilities.map(({ icon: Icon, tag, title, detail }) => (
                  <li className="solution-row" key={title}>
                    <span className="icon-badge" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <div>
                      <span className="solution-row__tag">{tag}</span>
                      <h3>{title}</h3>
                      <p>{detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="facilities-split__media" data-gsap="image-unmask">
              <figure className="media-frame">
                <ManagedImage
                  path={coveredPhoto.storagePath}
                  src={coveredPhoto.src}
                  fallbackSrc="/images/warehouse/photo-00.png"
                  width={1020}
                  height={765}
                  alt={coveredPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  data-source="company"
                  data-subject="warehouse"
                />
              </figure>
              <figure className="media-frame">
                <ManagedImage
                  path={yardPhoto.storagePath}
                  src={yardPhoto.src}
                  fallbackSrc="/frames/stills/still-04.jpg"
                  width={1020}
                  height={765}
                  alt={yardPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  data-source="company"
                  data-subject="warehouse"
                />
              </figure>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;
