import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { normalizeWarehousePhotos, type WarehousePhoto } from "@/lib/warehouseMedia";
import { firebaseConfigured } from "@/lib/firebase";
import { listPublishedGallery } from "@/lib/cms";
import type { QueryDocumentSnapshot, DocumentData } from "firebase/firestore";
import ManagedImage from "@/components/ManagedImage";

const fallbackPhotos: WarehousePhoto[] = [
  { id: "warehouse-forklift", src: "/assets/img/photo-f3488990-960.jpg", alt: "Licensed reference photograph of forklifts and pallet racks; not Sunil International premises" },
  { id: "warehouse-yard", src: "/assets/img/photo-f18400243-960.jpg", alt: "Licensed reference photograph of a forklift beside a warehouse; not Sunil International premises" },
];

const galleryCategories = ["Warehouse Exterior & Premises", "Covered Warehouse Facilities", "Open Yard Storage", "Forklift & Material Handling", "Container De-stuffing Operations", "Cargo Loading & Unloading", "Bulk Cargo Handling", "Warehouse Team & Operations"];

interface GallerySectionProps {
  preview?: boolean;
}

const GallerySection = ({ preview = false }: GallerySectionProps) => {
  const [photos, setPhotos] = useState(fallbackPhotos);
  const [hasCompanyPhotos, setHasCompanyPhotos] = useState(false);
  const [galleryCursor, setGalleryCursor] = useState<QueryDocumentSnapshot<DocumentData> | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activePhoto, setActivePhoto] = useState<WarehousePhoto | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All photographs");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    const endpoint = import.meta.env.VITE_WAREHOUSE_MEDIA_ENDPOINT?.trim();
    const useLegacyMedia = async () => {
      if (!endpoint) return;
      try {
        const response = await fetch(endpoint);
        if (!response.ok) throw new Error("Media service unavailable.");
        const nextPhotos = normalizeWarehousePhotos(await response.json());
        if (active && nextPhotos.length) { setPhotos(nextPhotos); setHasCompanyPhotos(true); }
      } catch { if (active) setLoadError("Gallery images could not be refreshed; showing the available reference photographs."); }
    };
    if (firebaseConfigured) {
      listPublishedGallery().then(async (result) => {
        if (!active) return;
        setGalleryCursor(result.last); setHasMore(result.hasMore);
        const next = result.items.map((item: any) => ({ id: item.id, src: item.imageUrl, storagePath: item.storagePath, title: item.title, description: item.description, category: item.category, alt: item.altText || item.title })).filter((item: any) => (item.src || item.storagePath) && item.alt);
        if (next.length) { setPhotos(next); setHasCompanyPhotos(true); }
        else await useLegacyMedia();
      }).catch(async () => { if (active) setLoadError("Published gallery content could not be loaded."); await useLegacyMedia(); });
    } else void useLegacyMedia();
    return () => { active = false; };
  }, []);

  const loadMore = async () => {
    if (loadingMore || !galleryCursor) return;
    setLoadingMore(true); setLoadError("");
    try {
      const result = await listPublishedGallery(galleryCursor);
      setPhotos((current) => [...current, ...result.items.map((item: any) => ({ id: item.id, src: item.imageUrl, storagePath: item.storagePath, title: item.title, description: item.description, category: item.category, alt: item.altText || item.title }))]);
      setGalleryCursor(result.last); setHasMore(result.hasMore);
    } catch { setLoadError("More gallery images could not be loaded. Please try again."); }
    finally { setLoadingMore(false); }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activePhoto) {
      if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (dialog.open && typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }, [activePhoto]);

  const visiblePhotos = (preview ? photos.slice(0, 2) : photos).filter((photo) => selectedCategory === "All photographs" || photo.category === selectedCategory);

  return (
    <section className={`section gallery-section${preview ? " gallery-section--preview" : ""}`} id="gallery" aria-labelledby="gallery-h">
      <div className="wrap">
        <div className="section-head gallery-head">
          <h2 id="gallery-h">{preview ? "Warehouse gallery" : "Warehouse and infrastructure photographs"}</h2>
          <p>
            {hasCompanyPhotos
              ? "Photographs supplied by the Sunil International media library."
              : "Licensed warehouse reference photographs; they do not depict Sunil International premises."}
          </p>
          {loadError && <p className="gallery-status" role="status">{loadError}</p>}
        </div>
        {!preview && <nav className="gallery-categories" aria-label="Gallery categories"><button type="button" aria-pressed={selectedCategory === "All photographs"} onClick={() => setSelectedCategory("All photographs")}>All photographs</button>{galleryCategories.map((category) => <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>{category}</button>)}</nav>}
        {!preview && hasMore && <button className="btn btn--secondary gallery-more" type="button" onClick={() => void loadMore()} disabled={loadingMore}>{loadingMore ? "Loading images…" : "Load more images"}</button>}
        {visiblePhotos.length ? <div className="grid gallery-grid">
          {visiblePhotos.map((photo) => (
            <figure className="gallery-photo span-6" key={photo.id}>
              <button className="gallery-open" type="button" onClick={() => setActivePhoto(photo)} aria-label={`Open photograph: ${photo.alt}`}>
                <ManagedImage path={(photo as any).storagePath} src={photo.src} alt={photo.alt} width={960} height={640} loading="lazy" decoding="async" data-source={hasCompanyPhotos ? "company" : "stand-in"} data-subject="warehouse" />
              </button>
            </figure>
          ))}
        </div> : <p className="gallery-empty" role="status">{hasMore ? "No photographs in this loaded set. Load more images to continue checking this category." : "No published photographs in this category yet."}</p>}
        {preview && <Link className="link gallery-more" to="/gallery">View the gallery</Link>}
      </div>
      <dialog
        className="gallery-lightbox"
        ref={dialogRef}
        aria-labelledby="gallery-lightbox-caption"
        onClose={() => setActivePhoto(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setActivePhoto(null); }}
      >
        {activePhoto && (
          <div className="gallery-lightbox__content">
            <button className="btn btn--secondary gallery-lightbox__close" type="button" onClick={() => setActivePhoto(null)}>Close</button>
            <ManagedImage path={(activePhoto as any).storagePath} src={activePhoto.src} alt={activePhoto.alt} width={960} height={640} />
            <p id="gallery-lightbox-caption">{activePhoto.title || activePhoto.alt}{activePhoto.description ? ` — ${activePhoto.description}` : ""}</p>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default GallerySection;
