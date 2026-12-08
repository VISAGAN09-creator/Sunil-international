import { useEffect, useRef, useState } from "react";
import { ArrowRight, Maximize2 } from "lucide-react";
import { Link } from "react-router-dom";
import { normalizeWarehousePhotos, type WarehousePhoto } from "@/lib/warehouseMedia";
import { type QueryDocumentSnapshot, type DocumentData } from "firebase/firestore";
import { db, firebaseConfigured } from "@/lib/firebase";
import { listPublishedGallery } from "@/lib/cms";
import { subscribeGalleryInvalidation } from "@/hooks/useCms";
import ManagedImage from "@/components/ManagedImage";
import { useGsapSectionAnimations } from "@/lib/animations";
import { companyWarehousePhotos, galleryCategories, localFallbackPhotoFor } from "@/lib/warehousePhotos";

interface GallerySectionProps {
  preview?: boolean;
  heading?: string;
  description?: string;
}

type GalleryPhoto = WarehousePhoto & {
  storagePath?: string;
  srcSet?: string;
  sizes?: string;
};

type PublishedGalleryDoc = {
  id?: string;
  imageUrl?: string;
  storagePath?: string;
  title?: string;
  description?: string;
  category?: string;
  altText?: string;
};

const GALLERY_CACHE_TTL_MS = 60_000;
let galleryCache: { items: GalleryPhoto[]; last?: QueryDocumentSnapshot<DocumentData>; hasMore: boolean; fetchedAt: number } | null = null;
let galleryInFlight: Promise<void> | null = null;

type GallerySpanVariant = "lead" | "wide" | "pair" | "half" | "full" | "std";

function computeGallerySpans(total: number, preview: boolean): GallerySpanVariant[] {
  if (preview) {
    return Array.from({ length: total }, (_, idx) => (idx === 0 ? "lead" : idx === 1 ? "pair" : "std"));
  }
  const result: GallerySpanVariant[] = [];
  let remaining = total;
  let cycle = 0;

  while (remaining > 0) {
    if (remaining === 1) {
      result.push("full");
      break;
    }
    if (remaining === 2) {
      result.push("half", "half");
      break;
    }
    if (remaining === 3) {
      result.push("std", "std", "std");
      break;
    }
    if (remaining === 4) {
      result.push("lead", "pair", "half", "half");
      break;
    }
    if (remaining === 6) {
      result.push("lead", "pair", "half", "half", "half", "half");
      break;
    }

    if (cycle % 2 === 0) {
      result.push("lead", "pair", "std", "std", "std");
    } else {
      result.push("pair", "wide", "std", "std", "std");
    }
    remaining -= 5;
    cycle += 1;
  }

  return result;
}

const GallerySection = ({ preview = false, heading, description }: GallerySectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => galleryCache?.items ?? companyWarehousePhotos);
  const [hasCompanyPhotos, setHasCompanyPhotos] = useState(true);
  const [galleryCursor, setGalleryCursor] = useState<QueryDocumentSnapshot<DocumentData> | undefined>(() => galleryCache?.last);
  const [hasMore, setHasMore] = useState(() => galleryCache?.hasMore ?? false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All photographs");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useGsapSectionAnimations(sectionRef, [preview, selectedCategory, photos.length]);

  useEffect(() => {
    let active = true;
    const endpoint = import.meta.env.VITE_WAREHOUSE_MEDIA_ENDPOINT?.trim();

    const loadLegacyMedia = async () => {
      if (!endpoint) return;
      try {
        const response = await fetch(endpoint);
        if (!response.ok) throw new Error("Media service unavailable.");
        const nextPhotos = normalizeWarehousePhotos(await response.json());
        if (active && nextPhotos.length) {
          const seen = new Set(nextPhotos.map((p) => p.src || p.id));
          setPhotos([...nextPhotos, ...companyWarehousePhotos.filter((p) => !seen.has(p.src) && !seen.has(p.id))]);
          setHasCompanyPhotos(true);
        }
      } catch {
        if (active) setLoadError("Gallery images could not be refreshed; showing the available reference photographs.");
      }
    };

    const toGalleryPhoto = (raw: PublishedGalleryDoc & { id?: string }): GalleryPhoto => ({
      id: raw.id ?? "",
      src: raw.imageUrl ?? "",
      storagePath: raw.storagePath,
      title: raw.title,
      description: raw.description,
      category: raw.category,
      alt: raw.altText || raw.title || "",
    });

    const mergeWithBuiltIn = (cmsList: GalleryPhoto[]): GalleryPhoto[] => {
      if (cmsList.length >= 20) return cmsList;
      if (cmsList.length > 0) {
        const seenIds = new Set(cmsList.map((item) => item.id));
        const seenSrcs = new Set(cmsList.map((item) => item.src).filter(Boolean));
        return [
          ...cmsList,
          ...companyWarehousePhotos.filter((item) => !seenIds.has(item.id) && !seenSrcs.has(item.src)),
        ];
      }
      return companyWarehousePhotos;
    };

    const fetchGallery = async (force = false) => {
      if (!firebaseConfigured || !db) return;
      if (!force && galleryCache && Date.now() - galleryCache.fetchedAt < GALLERY_CACHE_TTL_MS) {
        if (active) {
          setPhotos(galleryCache.items);
          setGalleryCursor(galleryCache.last);
          setHasMore(galleryCache.hasMore);
          setHasCompanyPhotos(true);
          setLoadError("");
        }
        return;
      }
      if (!galleryInFlight || force) {
        galleryInFlight = (async () => {
          const result = await listPublishedGallery();
          const firstBatch = result.items
            .map((item) => toGalleryPhoto(item as PublishedGalleryDoc & { id?: string }))
            .filter((item) => Boolean((item.src || item.storagePath) && item.alt));

          const combined = [...firstBatch];
          let cursor = result.last;
          let more = result.hasMore;
          let pagesFetched = 0;
          while (more && cursor && pagesFetched < 10) {
            pagesFetched += 1;
            try {
              const extra = await listPublishedGallery(cursor);
              const seenIds = new Set(combined.map((item) => item.id));
              const mapped = extra.items
                .map((item) => toGalleryPhoto(item as PublishedGalleryDoc & { id?: string }))
                .filter((item) => Boolean((item.src || item.storagePath) && item.alt) && !seenIds.has(item.id));
              combined.push(...mapped);
              cursor = extra.last;
              more = extra.hasMore;
            } catch {
              more = false;
            }
          }

          galleryCache = {
            items: mergeWithBuiltIn(combined),
            last: cursor,
            hasMore: more,
            fetchedAt: Date.now(),
          };
          if (!combined.length) void loadLegacyMedia();
        })().finally(() => {
          galleryInFlight = null;
        });
      }
      try {
        await galleryInFlight;
        if (active && galleryCache) {
          setPhotos(galleryCache.items);
          setGalleryCursor(galleryCache.last);
          setHasMore(galleryCache.hasMore);
          setHasCompanyPhotos(true);
          setLoadError("");
        }
      } catch {
        if (active) setLoadError("Published gallery content could not be loaded.");
        void loadLegacyMedia();
      }
    };

    if (firebaseConfigured && db) {
      void fetchGallery(false);
      const unsubscribe =
        typeof subscribeGalleryInvalidation === "function"
          ? subscribeGalleryInvalidation(() => {
              galleryCache = null;
              void fetchGallery(true);
            })
          : undefined;
      return () => {
        active = false;
        unsubscribe?.();
      };
    }

    void loadLegacyMedia();
    return () => {
      active = false;
    };
  }, []);

  const loadMore = async () => {
    if (loadingMore || !galleryCursor) return;
    setLoadingMore(true);
    setLoadError("");
    try {
      const result = await listPublishedGallery(galleryCursor);
      setPhotos((current) => [
        ...current,
        ...result.items.map((raw): GalleryPhoto => {
          const item = raw as PublishedGalleryDoc;
          return {
            id: item.id ?? crypto.randomUUID(),
            src: item.imageUrl ?? "",
            storagePath: item.storagePath,
            title: item.title,
            description: item.description,
            category: item.category,
            alt: item.altText || item.title || "Warehouse photograph",
          };
        }),
      ]);
      setGalleryCursor(result.last);
      setHasMore(result.hasMore);
    } catch {
      setLoadError("More gallery images could not be loaded. Please try again.");
    } finally {
      setLoadingMore(false);
    }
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

  const visiblePhotos = (preview ? photos.slice(0, 6) : photos).filter(
    (photo) => selectedCategory === "All photographs" || photo.category === selectedCategory,
  );
  const categoryCounts = new Map<string, number>();
  photos.forEach((photo) => {
    if (photo.category) categoryCounts.set(photo.category, (categoryCounts.get(photo.category) ?? 0) + 1);
  });

  return (
    <section
      ref={sectionRef}
      className={`section gallery-section${preview ? " gallery-section--preview" : ""}`}
      id="gallery"
      aria-labelledby="gallery-h"
    >
      <div className="wrap">
        <div className="section-head gallery-head section-head--split" data-gsap="fade-up">
          <div>
            <span className="section-eyebrow">{preview ? "05 / FACILITY GALLERY" : "CATEGORIZED ARCHIVE"}</span>
            <h2 id="gallery-h">
              {heading || (preview ? "Warehouse gallery" : "Warehouse and infrastructure photographs")}
            </h2>
            <p>
              {description ||
                (hasCompanyPhotos
                  ? "Photographs of Sunil International’s warehouse bays, dock facilities, cargo handling, and premises."
                  : "Warehouse reference photographs.")}
            </p>
            {loadError && (
              <p className="gallery-status" role="status">
                {loadError}
              </p>
            )}
          </div>
          {preview && (
            <Link className="btn-link gallery-more" to="/gallery">
              <span>View the gallery</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>

        {!preview && (
          <>
            <nav className="gallery-categories" aria-label="Gallery categories">
              <button
                type="button"
                aria-pressed={selectedCategory === "All photographs"}
                onClick={() => setSelectedCategory("All photographs")}
              >
                All photographs{" "}
                <span className="gallery-category-count" aria-hidden="true">
                  {photos.length}
                </span>
              </button>
              {galleryCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}{" "}
                  <span className="gallery-category-count" aria-hidden="true">
                    {categoryCounts.get(category) ?? 0}
                  </span>
                </button>
              ))}
            </nav>

            <div className="gallery-categories-mobile">
              <label className="gallery-filter-label" htmlFor="gallery-category-select">
                Filter photographs
              </label>
              <select
                id="gallery-category-select"
                className="gallery-filter-select"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                <option value="All photographs">All photographs ({photos.length})</option>
                {galleryCategories.map((category) => (
                  <option key={category} value={category}>
                    {category} ({categoryCounts.get(category) ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {!preview && hasMore && (
          <button
            className="btn btn--secondary gallery-more"
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading images…" : "Load more images"}
          </button>
        )}

        {visiblePhotos.length ? (
          <div
            className={`gallery-grid gallery-asym${preview ? " gallery-grid--preview gallery-asym--preview" : ""}`}
            data-gsap="stagger-group"
          >
            {(() => {
              const variants = computeGallerySpans(visiblePhotos.length, preview);
              return visiblePhotos.map((photo, index) => {
                const variant = variants[index] ?? "std";
                const variantClass = variant !== "std" ? ` gallery-photo--${variant}` : "";
                return (
                  <figure
                    key={photo.id}
                    data-gsap="stagger-item"
                    className={`gallery-photo${variantClass}`}
                  >
                    <button
                      className="gallery-open"
                      type="button"
                      onClick={() => setActivePhoto(photo)}
                      aria-label={`Open photograph: ${photo.alt}`}
                    >
                      <ManagedImage
                        path={photo.storagePath}
                        src={photo.src}
                        fallbackSrc={localFallbackPhotoFor(photo.id || photo.src, index)}
                        srcSet={photo.srcSet}
                        sizes={photo.sizes}
                        alt={photo.alt}
                        width={960}
                        height={720}
                        loading={preview || index < 6 ? "eager" : "lazy"}
                        decoding="async"
                        data-source={hasCompanyPhotos ? "company" : "stand-in"}
                        data-subject="warehouse"
                      />
                      <span className="gallery-open__zoom" aria-hidden="true">
                        <Maximize2 size={15} />
                      </span>
                    </button>
                  </figure>
                );
              });
            })()}
          </div>
        ) : (
          <p className="gallery-empty" role="status">
            {hasMore
              ? "No photographs in this loaded set. Load more images to continue checking this category."
              : "No published photographs in this category yet."}
          </p>
        )}
      </div>

      <dialog
        className="gallery-lightbox"
        ref={dialogRef}
        aria-labelledby="gallery-lightbox-caption"
        onClose={() => setActivePhoto(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setActivePhoto(null);
        }}
      >
        {activePhoto && (
          <div className="gallery-lightbox__content">
            <button
              className="btn btn--secondary gallery-lightbox__close"
              type="button"
              onClick={() => setActivePhoto(null)}
            >
              Close
            </button>
            <ManagedImage
              path={activePhoto.storagePath}
              src={activePhoto.src}
              fallbackSrc={localFallbackPhotoFor(activePhoto.id || activePhoto.src)}
              srcSet={activePhoto.srcSet}
              sizes="92vw"
              alt={activePhoto.alt}
              width={1280}
              height={960}
            />
            <p id="gallery-lightbox-caption">
              {activePhoto.title || activePhoto.alt}
              {activePhoto.description ? ` — ${activePhoto.description}` : ""}
            </p>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default GallerySection;
