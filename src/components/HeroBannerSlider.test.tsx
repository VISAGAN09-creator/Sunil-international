import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import HeroBannerSlider from "@/components/HeroBannerSlider";

const defaultSlides = [
  { imageUrl: "/images/warehouse/photo-08.webp", altText: "Warehouse bay" },
];

describe("HeroBannerSlider tagline reveal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("plays Stage 1 (7 pixel icons), Stage 2 (typewriter + ghosting), and holds in Stage 3 while keeping CTAs usable", () => {
    const { container } = render(
      <MemoryRouter>
        <HeroBannerSlider
          heading="Warehousing & cargo handling in Chennai"
          subheading="Covered warehouse space and cargo-handling support in Puzhal and Manali."
          primaryButtonText="Explore Our Facilities"
          primaryButtonUrl="/warehouse-facilities"
          secondaryButtonText="Request a quotation"
          secondaryButtonUrl="/contact"
          slides={defaultSlides}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Warehousing & cargo handling in Chennai" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Our Facilities" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Request a quotation" })).toBeVisible();

    const svgs = container.querySelectorAll(".hero-reveal__icon svg");
    expect(svgs).toHaveLength(7);
    svgs.forEach((svg) => {
      expect(svg).toHaveAttribute("viewBox", "0 0 12 12");
      expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
    });

    // Stage 1: icons pop in sequentially before typing starts
    expect(container.querySelectorAll(".hero-reveal__icon.is-visible")).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.querySelectorAll(".hero-reveal__icon.is-visible")).toHaveLength(7);
    expect(container.querySelectorAll(".hero-reveal__char")).toHaveLength(0);

    // Stage 2: first character types at 1500ms and newest character is marked .is-fresh
    act(() => {
      vi.advanceTimersByTime(500);
    });
    const firstChars = container.querySelectorAll(".hero-reveal__char");
    expect(firstChars).toHaveLength(1);
    expect(firstChars[0]).toHaveTextContent("W");
    expect(firstChars[0]).toHaveClass("is-fresh");

    // Mid-way through Stage 2: earlier icons ghost/fade/collapse as text grows
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.querySelectorAll(".hero-reveal__char").length).toBeGreaterThan(10);
    expect(container.querySelectorAll(".hero-reveal__char.is-fresh")).toHaveLength(1);
    expect(container.querySelectorAll(".hero-reveal__icon.is-collapsed").length).toBeGreaterThan(0);

    // Stage 3: after 5.2s total, full headline is settled and all icons are cleared
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(container.querySelectorAll(".hero-reveal__char")).toHaveLength(34); // non-space characters
    expect(container.querySelectorAll(".hero-reveal__char.is-fresh")).toHaveLength(0);
    expect(container.querySelector(".hero-reveal__icons")).toHaveClass("is-done");
  });

  it("renders the final settled headline immediately when prefers-reduced-motion is enabled", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );

    const { container } = render(
      <MemoryRouter>
        <HeroBannerSlider
          heading="Warehousing & cargo handling in Chennai"
          slides={defaultSlides}
        />
      </MemoryRouter>,
    );

    expect(container.querySelectorAll(".hero-reveal__char")).toHaveLength(34);
    expect(container.querySelectorAll(".hero-reveal__char.is-fresh")).toHaveLength(0);
    expect(container.querySelector(".hero-reveal__icons")).toHaveClass("is-done");
  });
});
