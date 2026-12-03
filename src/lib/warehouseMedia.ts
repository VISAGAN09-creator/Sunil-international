export interface WarehousePhoto {
  id: string;
  src: string;
  alt: string;
  category?: string;
  title?: string;
  description?: string;
}

export const normalizeWarehousePhotos = (value: unknown): WarehousePhoto[] => {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    if (typeof record.src !== "string" || typeof record.alt !== "string" || !record.alt.trim()) return [];

    try {
      const url = new URL(record.src, "https://warehouse-media.invalid");
      if (url.protocol !== "https:" && url.protocol !== "http:") return [];
    } catch {
      return [];
    }

    return [{
      id: typeof record.id === "string" ? record.id : `warehouse-image-${index}`,
      src: record.src,
      alt: record.alt.trim(),
      ...(typeof record.category === "string" ? { category: record.category } : {}),
      ...(typeof record.title === "string" ? { title: record.title } : {}),
      ...(typeof record.description === "string" ? { description: record.description } : {}),
    }];
  });
};
