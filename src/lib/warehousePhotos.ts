import type { WarehousePhoto } from "./warehouseMedia";

export const galleryCategories = [
  "Warehouse Exterior & Premises",
  "Covered Warehouse Facilities",
  "Open Yard Storage",
  "Forklift & Material Handling",
  "Container De-stuffing Operations",
  "Cargo Loading & Unloading",
  "Bulk Cargo Handling",
  "Warehouse Team & Operations",
] as const;

/**
 * Curated Sunil International warehouse & operations photography (32 unique photographs)
 * sourced from company premises, dock bays, handling gear, and active storage zones.
 * The first six entries serve as the balanced 3x2 homepage showcase.
 */
export const companyWarehousePhotos: (WarehousePhoto & { srcSet?: string; sizes?: string })[] = [
  // Showcase highlights (first 6 rendered on Homepage 3x2 preview grid)
  {
    id: "si-covered-main-hall",
    src: "/images/warehouse/photo-08.webp",
    title: "Clear-Span Covered Storage Bay",
    description: "High-clearance steel-truss warehouse bay with painted floor zone markings and loading shutters.",
    category: "Covered Warehouse Facilities",
    alt: "Spacious clear-span covered warehouse bay with floor zone markings at Sunil International",
  },
  {
    id: "si-forklift-bay-handling",
    src: "/images/warehouse/photo-05.webp",
    title: "Forklift & Material Handling",
    description: "3-ton industrial forklift operating beside timber export crates and wrapped drums.",
    category: "Forklift & Material Handling",
    alt: "Yellow industrial forklift staged beside wooden crates and drums inside covered warehouse",
  },
  {
    id: "si-crane-cargo-unloading",
    src: "/images/warehouse/photo-17.webp",
    title: "Heavy IBC Crane Unloading",
    description: "Mobile hydraulic crane unloading an intermediate bulk container (IBC) from a freight truck at the dock.",
    category: "Forklift & Material Handling",
    alt: "Mobile hydraulic crane lifting a palletized IBC tote onto a freight truck at warehouse loading bay",
  },
  {
    id: "si-dock-bay-1",
    src: "/images/warehouse/photo-11.webp",
    title: "Loading Dock Bay 1",
    description: "Raised concrete loading platform with wide roller shutter, safety ramp, and overhead fire line.",
    category: "Cargo Loading & Unloading",
    alt: "Raised concrete loading dock and Bay 1 roller shutter under protective canopy",
  },
  {
    id: "si-bulk-polymer-bays",
    src: "/images/warehouse/photo-25.webp",
    title: "Bulk Bagged Cargo Bays",
    description: "Dedicated floor-marked storage bays stacked uniformly with industrial polymer sacks.",
    category: "Bulk Cargo Handling",
    alt: "Two high-volume warehouse bays neatly stacked with white bulk cargo sacks",
  },
  {
    id: "si-ops-office-bay",
    src: "/images/warehouse/photo-24.webp",
    title: "Warehouse Floor & Supervisor Cabin",
    description: "In-bay inventory supervisor office overlooking organized export carton stacks and active aisles.",
    category: "Warehouse Team & Operations",
    alt: "Enclosed warehouse supervisor office cabin inside active storage hall with neatly stacked cartons",
  },

  // Remaining 26 categorized photographs across all facility & operations views
  {
    id: "si-covered-bay-north",
    src: "/images/warehouse/photo-18.webp",
    title: "High-Bay Steel Truss Warehouse Hall",
    description: "Dedicated covered floor space with marked zones, emergency fire points, and dock shutters.",
    category: "Covered Warehouse Facilities",
    alt: "Wide interior view of clear-span covered warehouse hall with steel roof trusses and dock shutters",
  },
  {
    id: "si-covered-high-bay-lighting",
    src: "/images/warehouse/photo-10.webp",
    title: "CCTV & High-Bay Operations Monitoring",
    description: "Ceiling-mounted surveillance cameras and high-bay LED lighting overseeing daily bay activity.",
    category: "Warehouse Team & Operations",
    alt: "High-bay warehouse steel truss ceiling equipped with LED lighting and surveillance cameras",
  },
  {
    id: "si-covered-appliances",
    src: "/images/warehouse/photo-01.webp",
    title: "Boxed Appliance Consignments",
    description: "Branded packaged commercial appliances stacked cleanly inside weather-protected bays.",
    category: "Covered Warehouse Facilities",
    alt: "Stacked commercial air-conditioning cartons stored indoors on warehouse floor",
  },
  {
    id: "si-covered-ibc-totes",
    src: "/images/warehouse/photo-07.webp",
    title: "Covered IBC Liquid Storage",
    description: "Caged intermediate bulk containers staged in uniform rows within covered storage bays.",
    category: "Covered Warehouse Facilities",
    alt: "Rows of palletized intermediate bulk container totes stored inside covered warehouse bay",
  },
  {
    id: "si-covered-strapped-cartons",
    src: "/images/warehouse/photo-12.webp",
    title: "Sorted Import Cartons & Baled Lots",
    description: "De-stuffed export cartons and woven green cargo bales segregated inside painted bay lines.",
    category: "Container De-stuffing Operations",
    alt: "Strapped corrugated export cartons and green cargo bales neatly stacked inside floor bay lines",
  },
  {
    id: "si-covered-wooden-crates",
    src: "/images/warehouse/photo-21.webp",
    title: "De-stuffed Timber Crates & Boxed Cargo",
    description: "Barcoded import timber crates and commercial cartons tallied and stacked into receiving bays.",
    category: "Container De-stuffing Operations",
    alt: "Tall stacks of wooden export crates and labelled cardboard cartons inside warehouse",
  },
  {
    id: "si-covered-export-stack",
    src: "/images/warehouse/photo-22.webp",
    title: "Palletized Container Consignment Blocks",
    description: "Strapped consignment cartons unstuffed, inspected, and arranged in high-density bay blocks.",
    category: "Container De-stuffing Operations",
    alt: "High block stack of strapped export cartons arranged inside covered storage bay",
  },
  {
    id: "si-covered-central-aisle",
    src: "/images/warehouse/photo-27.webp",
    title: "Forklift Handling Aisle & Pallet Staging",
    description: "Wide central forklift corridor with fork attachments and staged pallet handling equipment.",
    category: "Forklift & Material Handling",
    alt: "Wide warehouse central aisle with forklift extensions, pallet, stacked sacks, and cartons",
  },
  {
    id: "si-covered-stretch-pallets",
    src: "/images/warehouse/photo-31.webp",
    title: "Stretch-Wrapped Pallet Stacks",
    description: "Uniformly strapped and stretch-wrapped export pallets tiered four levels high.",
    category: "Covered Warehouse Facilities",
    alt: "Stretch-wrapped and strapped export cargo pallets stacked four tiers high indoors",
  },

  // Bulk Cargo Handling
  {
    id: "si-bulk-steel-drums",
    src: "/images/warehouse/photo-02.webp",
    title: "Palletized Steel Drums",
    description: "Blue and red closed-head steel drums strapped onto heavy-duty wooden pallets.",
    category: "Bulk Cargo Handling",
    alt: "Blue and red steel drums double-stacked on wooden pallets inside warehouse bay",
  },
  {
    id: "si-bulk-fibc-black",
    src: "/images/warehouse/photo-04.webp",
    title: "Jumbo FIBC Bulk Bags",
    description: "High-volume woven black jumbo bulk bags staged cleanly inside weatherproof storage bays.",
    category: "Bulk Cargo Handling",
    alt: "High stack of black woven jumbo FIBC bulk bags inside covered warehouse",
  },
  {
    id: "si-bulk-grey-sacks",
    src: "/images/warehouse/photo-06.webp",
    title: "Woven Commodity Sacks",
    description: "Uniformly stacked bulk commodity sacks occupying full-span warehouse bays.",
    category: "Bulk Cargo Handling",
    alt: "Deep warehouse bay filled with neatly stacked woven commodity sacks",
  },
  {
    id: "si-bulk-soda-ash-fibc",
    src: "/images/warehouse/photo-09.webp",
    title: "1,000 kg Industrial FIBC Bags",
    description: "Heavy-duty dense chemical bulk bags tiered three-high with intact lifting loops.",
    category: "Bulk Cargo Handling",
    alt: "Stacked 1,000 kg white FIBC jumbo bulk bags inside covered storage facility",
  },
  {
    id: "si-bulk-paper-bales",
    src: "/images/warehouse/photo-20.webp",
    title: "Palletized Industrial Bales",
    description: "Stretch-wrapped bulk paper and fibre bales stored on elevated wooden pallets.",
    category: "Bulk Cargo Handling",
    alt: "Stretch-wrapped industrial pulp and paper bales stacked three-high on wooden pallets",
  },
  {
    id: "si-bulk-fibre-drums",
    src: "/images/warehouse/photo-26.webp",
    title: "Wrapped Fibre Cargo Drums",
    description: "Cylindrical fibre drums palletized, banded, and shrink-wrapped for clean bulk storage.",
    category: "Bulk Cargo Handling",
    alt: "Shrink-wrapped cylindrical fibre drums stacked two tiers high on wooden pallets",
  },

  // Cargo Loading & Unloading
  {
    id: "si-dock-bay-2",
    src: "/images/warehouse/photo-15.webp",
    title: "Loading Bay 2 Ramp & Canopy",
    description: "Covered concrete dock apron at Bay 2 featuring overhead lighting and red fire hydrant piping.",
    category: "Cargo Loading & Unloading",
    alt: "Bay 2 concrete loading dock ramp and roller shutter with red fire hydrant line and CCTV",
  },
  {
    id: "si-dock-bay-3",
    src: "/images/warehouse/photo-13.webp",
    title: "Bay 3 Roller Shutter & Bumper",
    description: "Truck-height dock Bay 3 fitted with hazard-striped impact bumper and overhanging rain canopy.",
    category: "Cargo Loading & Unloading",
    alt: "Closed Bay 3 warehouse loading shutter with yellow-and-black dock bumper and awning",
  },
  {
    id: "si-dock-bay-4",
    src: "/images/warehouse/photo-14.webp",
    title: "Bay 4 Elevated Dock Platform",
    description: "Wide concrete loading platform serving Bay 4 beneath covered steel truss canopy.",
    category: "Cargo Loading & Unloading",
    alt: "Elevated concrete loading dock platform in front of Bay 4 roller shutter under metal canopy",
  },
  {
    id: "si-dock-freight-vehicles",
    src: "/images/warehouse/photo-23.webp",
    title: "Staged Freight Dispatch Vehicles",
    description: "Commercial box trucks and haulage carriers positioned alongside covered warehouse shutters.",
    category: "Cargo Loading & Unloading",
    alt: "Commercial cargo truck and delivery tempo staged beside warehouse loading shutters",
  },

  // Warehouse Exterior & Premises
  {
    id: "si-exterior-facade-lane",
    src: "/images/warehouse/photo-00.webp",
    title: "Outdoor Yard Pallets & Paved Apron",
    description: "Open paved yard lane beside the warehouse holding staged industrial drums and timber pallets.",
    category: "Open Yard Storage",
    alt: "Paved exterior yard beside warehouse building with outdoor staged drums and pallets",
  },
  {
    id: "si-exterior-bay-corridor",
    src: "/images/warehouse/photo-19.webp",
    title: "Bay-Side Transport Corridor",
    description: "Gated boundary wall, speed-controlled internal roadway, and continuous dock awnings.",
    category: "Warehouse Exterior & Premises",
    alt: "Long exterior warehouse driveway lined with overhead bay awnings, fire boxes, and compound wall",
  },
  {
    id: "si-exterior-fire-perimeter",
    src: "/images/warehouse/photo-28.webp",
    title: "Perimeter Fire-Line & Hydrant Points",
    description: "Dedicated external fire-hydrant boxes, red overhead main line, and speed humps along the bay lane.",
    category: "Warehouse Exterior & Premises",
    alt: "Exterior warehouse wall equipped with mounted red fire-hydrant cabinet and loading platforms",
  },
  {
    id: "si-exterior-ramp-entry",
    src: "/images/warehouse/photo-29.webp",
    title: "Open Yard Compound & Ramp Apron",
    description: "Expansive outdoor hardstand lane and access ramp for staging heavy trucks and open-yard cargo.",
    category: "Open Yard Storage",
    alt: "Open compound yard apron and concrete access ramp alongside shaded warehouse perimeter",
  },
  {
    id: "si-exterior-truck-driveway",
    src: "/images/warehouse/photo-30.webp",
    title: "Loading Bay Canopy Row",
    description: "Series of covered loading platforms facing the compound truck apron with staff parking.",
    category: "Warehouse Exterior & Premises",
    alt: "Exterior driveway alongside raised warehouse dock canopies and shaded perimeter trees",
  },

  // Open Yard Storage
  {
    id: "si-open-yard-apron",
    src: "/images/warehouse/photo-32.webp",
    title: "Wide Compound Maneuvering Yard",
    description: "Broad graded open yard lane supporting heavy trailer turning and container staging.",
    category: "Open Yard Storage",
    alt: "Broad open compound roadway and external hardstand yard beside warehouse loading ramps",
  },

  // Warehouse Team & Operations
  {
    id: "si-ops-cctv-floor",
    src: "/images/warehouse/photo-03.webp",
    title: "24/7 CCTV Warehouse Surveillance",
    description: "Live overhead camera feed monitoring indoor bulk cargo stacks across active bays.",
    category: "Warehouse Team & Operations",
    alt: "Overhead CCTV security camera feed monitoring rows of white bulk sacks inside warehouse",
  },
];

export interface HeroSlideItem {
  title: string;
  imageUrl?: string;
  imageStoragePath?: string;
  altText?: string;
}

export interface LiveGalleryAsset {
  id: string;
  imageUrl?: string;
  storagePath?: string;
  title?: string;
  altText?: string;
}

export const OFFLINE_FALLBACK_PHOTO = "/images/warehouse/photo-00.png";

const LOCAL_STILLS = [
  "/images/warehouse/photo-00.png",
  "/frames/stills/still-05.jpg",
  "/frames/stills/still-03.jpg",
  "/frames/stills/still-01.jpg",
  "/frames/stills/still-04.jpg",
  "/frames/stills/still-02.jpg",
  "/frames/stills/still-06.jpg",
] as const;

const PHOTO_FALLBACK_BY_ID: Record<string, string> = {
  "si-covered-main-hall": "/images/warehouse/photo-00.png",
  "si-forklift-bay-handling": "/frames/stills/still-03.jpg",
  "si-crane-cargo-unloading": "/frames/stills/still-02.jpg",
  "si-dock-bay-1": "/frames/stills/still-01.jpg",
  "si-bulk-polymer-bays": "/frames/stills/still-05.jpg",
  "si-ops-office-bay": "/frames/stills/still-06.jpg",
  "si-covered-bay-north": "/frames/stills/still-05.jpg",
  "si-covered-high-bay-lighting": "/images/warehouse/photo-00.png",
  "si-exterior-bay-corridor": "/frames/stills/still-01.jpg",
  "si-exterior-ramp-entry": "/frames/stills/still-04.jpg",
};

const LEGACY_SRC_TO_ID = new Map<string, string>(
  companyWarehousePhotos.map((photo) => [photo.src, photo.id]),
);

export function localFallbackPhotoFor(srcOrId?: string, index = 0): string {
  if (srcOrId) {
    if (PHOTO_FALLBACK_BY_ID[srcOrId]) return PHOTO_FALLBACK_BY_ID[srcOrId];
    const matchedId = LEGACY_SRC_TO_ID.get(srcOrId);
    if (matchedId && PHOTO_FALLBACK_BY_ID[matchedId]) return PHOTO_FALLBACK_BY_ID[matchedId];
    if (matchedId) {
      const idx = companyWarehousePhotos.findIndex((p) => p.id === matchedId);
      if (idx >= 0) return LOCAL_STILLS[idx % LOCAL_STILLS.length];
    }
  }
  return LOCAL_STILLS[Math.abs(index) % LOCAL_STILLS.length] ?? OFFLINE_FALLBACK_PHOTO;
}

function mapWithLiveGallery(slide: HeroSlideItem, liveById: Map<string, LiveGalleryAsset>, fallbackList: LiveGalleryAsset[], index: number): HeroSlideItem {
  if (slide.imageStoragePath && !slide.imageUrl) return slide;
  if (slide.imageUrl && /^https:\/\//i.test(slide.imageUrl)) return slide;
  const matchedId = slide.imageUrl ? LEGACY_SRC_TO_ID.get(slide.imageUrl) : undefined;
  const live = (matchedId && liveById.get(matchedId)) || fallbackList[index % Math.max(fallbackList.length, 1)];
  if (live) {
    return {
      ...slide,
      imageUrl: live.imageUrl || localFallbackPhotoFor(matchedId || slide.imageUrl, index),
      imageStoragePath: live.storagePath,
      altText: slide.altText || live.altText || live.title,
    };
  }
  if (fallbackList.length === 0 && slide.imageUrl?.startsWith("/images/warehouse/") && slide.imageUrl !== OFFLINE_FALLBACK_PHOTO) {
    return { ...slide, imageUrl: slide.imageUrl };
  }
  return slide;
}

export function pickLiveWarehousePhoto(
  galleryAssets: LiveGalleryAsset[],
  preferredId: string,
  fallbackAlt: string,
  preferImmediateLocalFallback = false,
): { src: string; storagePath?: string; alt: string } {
  const localFallback = localFallbackPhotoFor(preferredId);
  const byId = galleryAssets.find((item) => item.id === preferredId) ?? galleryAssets[0];
  if (byId) {
    return {
      src: byId.imageUrl || localFallback,
      storagePath: byId.storagePath,
      alt: byId.altText || byId.title || fallbackAlt,
    };
  }
  const builtIn = companyWarehousePhotos.find((item) => item.id === preferredId);
  return {
    src: preferImmediateLocalFallback ? localFallback : (builtIn?.src || localFallback),
    alt: builtIn?.alt || fallbackAlt,
  };
}

/**
 * Curated 6-photo warehouse slideshow used for the Homepage hero background transition.
 */
export const defaultHeroSlides: HeroSlideItem[] = companyWarehousePhotos.slice(0, 6).map((photo) => ({
  title: photo.title || photo.category || "Warehouse Facility",
  imageUrl: photo.src,
  altText: photo.alt,
}));

export function resolveHeroSlides(
  items?: HeroSlideItem[],
  primaryImageUrl?: string,
  primaryAltText?: string,
  primaryStoragePath?: string,
  galleryAssets: LiveGalleryAsset[] = [],
  preferImmediateLocalFallback = false,
): HeroSlideItem[] {
  const liveById = new Map(galleryAssets.map((item) => [item.id, item]));
  const mapSlide = (slide: HeroSlideItem, idx: number): HeroSlideItem => {
    const mapped = mapWithLiveGallery(slide, liveById, galleryAssets, idx);
    if (
      preferImmediateLocalFallback &&
      galleryAssets.length === 0 &&
      !mapped.imageStoragePath &&
      mapped.imageUrl?.startsWith("/images/warehouse/") &&
      mapped.imageUrl !== OFFLINE_FALLBACK_PHOTO
    ) {
      return { ...mapped, imageUrl: localFallbackPhotoFor(mapped.imageUrl, idx) };
    }
    return mapped;
  };

  const configured = (items ?? []).filter((item) => Boolean(item.imageUrl || item.imageStoragePath));
  if (configured.length > 0) return configured.map(mapSlide);

  const slides: HeroSlideItem[] = [];
  if (primaryImageUrl || primaryStoragePath) {
    slides.push(
      mapSlide(
        {
          title: "Featured Warehouse Facility",
          imageUrl: primaryImageUrl,
          imageStoragePath: primaryStoragePath,
          altText: primaryAltText || "Sunil International warehouse facility in Chennai",
        },
        0,
      ),
    );
  }
  for (const fallbackSlide of defaultHeroSlides) {
    if (slides.length >= 6) break;
    const candidate = mapSlide(fallbackSlide, slides.length);
    if (!slides.some((existing) => existing.imageUrl && existing.imageUrl === candidate.imageUrl)) {
      slides.push(candidate);
    }
  }
  return slides;
}
