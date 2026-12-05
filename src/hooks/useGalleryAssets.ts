import { useEffect, useState } from "react";
import { db, firebaseConfigured } from "@/lib/firebase";
import { listPublishedGallery } from "@/lib/cms";
import type { LiveGalleryAsset } from "@/lib/warehousePhotos";

const ASSETS_CACHE_TTL_MS = 120_000;

let cachedAssets: { items: LiveGalleryAsset[]; fetchedAt: number } | null = null;
let assetsInFlight: Promise<LiveGalleryAsset[]> | null = null;

async function fetchAllGalleryAssets(): Promise<LiveGalleryAsset[]> {
  if (!firebaseConfigured || !db) return [];
  if (cachedAssets && Date.now() - cachedAssets.fetchedAt < ASSETS_CACHE_TTL_MS) {
    return cachedAssets.items;
  }
  if (!assetsInFlight) {
    assetsInFlight = (async () => {
      const first = await listPublishedGallery();
      const allDocs = [...first.items];
      let cursor = first.last;
      // Fetch additional batches if needed so exterior/ramp photos (orders > 12) are available.
      for (let page = 0; page < 3 && cursor; page += 1) {
        const next = await listPublishedGallery(cursor);
        allDocs.push(...next.items);
        cursor = next.last;
      }
      const normalized: LiveGalleryAsset[] = allDocs
        .map((raw) => {
          const item = raw as Record<string, unknown>;
          return {
            id: String(item.id ?? ""),
            imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : undefined,
            storagePath: typeof item.storagePath === "string" ? item.storagePath : undefined,
            title: typeof item.title === "string" ? item.title : undefined,
            altText: typeof item.altText === "string" ? item.altText : undefined,
          };
        })
        .filter((item) => Boolean(item.id && (item.imageUrl || item.storagePath)));
      cachedAssets = { items: normalized, fetchedAt: Date.now() };
      return normalized;
    })().finally(() => {
      assetsInFlight = null;
    });
  }
  return assetsInFlight;
}

export function usePublishedGalleryPhotos(): LiveGalleryAsset[] {
  const [assets, setAssets] = useState<LiveGalleryAsset[]>(() =>
    cachedAssets && Date.now() - cachedAssets.fetchedAt < ASSETS_CACHE_TTL_MS ? cachedAssets.items : [],
  );

  useEffect(() => {
    if (!firebaseConfigured || !db) return;
    let active = true;
    void fetchAllGalleryAssets()
      .then((items) => {
        if (active && items.length) setAssets(items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return assets;
}
