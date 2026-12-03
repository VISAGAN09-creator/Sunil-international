import { describe, expect, it } from "vitest";
import { normalizeWarehousePhotos } from "./warehouseMedia";

describe("normalizeWarehousePhotos", () => {
  it("keeps valid relative or web image URLs and drops malformed records", () => {
    expect(
      normalizeWarehousePhotos([
        { src: "/uploads/warehouse.jpg", alt: "Warehouse interior" },
        { src: "javascript:alert(1)", alt: "Unsafe" },
        { src: "/uploads/no-alt.jpg", alt: " " },
        null,
      ]),
    ).toEqual([
      { id: "warehouse-image-0", src: "/uploads/warehouse.jpg", alt: "Warehouse interior" },
    ]);
  });
});
