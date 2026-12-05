import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import HeroBannerSlider from "@/components/HeroBannerSlider";

const slides = [
  { title: "Slide 1", imageUrl: "/images/warehouse/photo-08.webp", altText: "Warehouse bay 1" },
  { title: "Slide 2", imageUrl: "/images/warehouse/photo-05.webp", altText: "Warehouse bay 2" },
];

describe("HeroBannerSlider", () => {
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

  it("renders headline, CTAs, and switches background slides via controls", () => {
    const { container } = render(
      <MemoryRouter>
        <HeroBannerSlider
          heading="Your Trusted Warehousing Partner in Chennai"
          subheading="Secure storage, efficient cargo handling and dependable warehouse solutions."
          primaryButtonText="Explore Our Facilities"
          primaryButtonUrl="/warehouse-facilities"
          secondaryButtonText="Request a Warehouse Quotation"
          secondaryButtonUrl="/contact"
          slides={slides}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Your Trusted Warehousing Partner in Chennai" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Our Facilities" })).toHaveAttribute("href", "/warehouse-facilities");
    expect(screen.getByRole("link", { name: "Request a Warehouse Quotation" })).toHaveAttribute("href", "/contact");

    const slideEls = container.querySelectorAll(".hero-banner__slide");
    expect(slideEls).toHaveLength(2);
    expect(slideEls[0]).toHaveClass("is-active");

    fireEvent.click(screen.getByRole("button", { name: "Next background slide" }));
    expect(slideEls[1]).toHaveClass("is-active");

    fireEvent.click(screen.getByRole("button", { name: "Previous background slide" }));
    expect(slideEls[0]).toHaveClass("is-active");
  });

  it("pauses automatic slide rotation when prefers-reduced-motion is enabled", () => {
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
        <HeroBannerSlider heading="Your Trusted Warehousing Partner in Chennai" slides={slides} />
      </MemoryRouter>,
    );

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(container.querySelectorAll(".hero-banner__slide")[0]).toHaveClass("is-active");
  });
});
