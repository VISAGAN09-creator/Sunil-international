import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import FlipCard from "@/components/FlipCard";
import HeroWarehouseReveal from "@/components/HeroWarehouseReveal";
import Navbar from "@/components/Navbar";
import StorageFacilitiesSection from "@/components/StorageFacilitiesSection";
import WarehouseShowcaseSection from "@/components/WarehouseShowcaseSection";
import About from "@/pages/About";
import { defaultHeroSlides } from "@/lib/warehousePhotos";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe("Redesigned Warehouse Experience", () => {
  it("renders the Warehouse Reveal hero with Sunil International branding, headline, CTAs, and slide controls", () => {
    const { container } = render(
      <MemoryRouter>
        <HeroWarehouseReveal slides={defaultHeroSlides} />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Your Trusted Warehousing Partner in Chennai" }),
    ).toBeInTheDocument();
    expect(screen.getByText("SUNIL")).toBeInTheDocument();
    expect(screen.getByText("INTERNATIONAL")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Our Facilities" })).toHaveAttribute(
      "href",
      "/warehouse-facilities",
    );
    expect(screen.getByRole("link", { name: "Request a Warehouse Quotation" })).toHaveAttribute("href", "/contact");

    const slides = container.querySelectorAll(".hero-banner__slide");
    expect(slides).toHaveLength(6);
    expect(slides[0]).toHaveClass("is-active");
    fireEvent.click(screen.getByRole("button", { name: "Next background slide" }));
    expect(slides[1]).toHaveClass("is-active");
  });

  it("switches active storage facility row, updates featured stage title, and renders interactive key service flip cards", () => {
    const { container } = render(
      <MemoryRouter>
        <StorageFacilitiesSection />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: /Five storage solutions engineered for operational discipline/i }),
    ).toBeInTheDocument();

    const openYardTab = screen.getByRole("tab", { name: /05\s+Open Yard Storage/i });
    fireEvent.click(openYardTab);
    expect(openYardTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/05 · OUTDOOR HARDSTAND/i)).toBeInTheDocument();

    const flipCards = container.querySelectorAll(".flip-grid--services .flip-card");
    expect(flipCards).toHaveLength(9);

    const detailsBtn = screen.getByRole("button", { name: "Flip card to view Cross-docking details" });
    fireEvent.click(detailsBtn);
    expect(flipCards[3]).toHaveClass("is-flipped");
  });

  it("renders 3D flip cards in About Us Vision & Mission and Core Values sections", () => {
    const { container } = render(
      <MemoryRouter>
        <About />
      </MemoryRouter>,
    );

    const visionCards = container.querySelectorAll(".flip-grid--vision .flip-card--dark");
    const valueCards = container.querySelectorAll(".flip-grid--values .flip-card--light");
    expect(visionCards).toHaveLength(2);
    expect(valueCards).toHaveLength(6);

    const flipVisionBtn = screen.getByRole("button", {
      name: "Flip card to view A trusted warehousing partner in South India details",
    });
    fireEvent.click(flipVisionBtn);
    expect(visionCards[0]).toHaveClass("is-flipped");
  });

  it("toggles FlipCard front/back state cleanly and exposes back CTA link", () => {
    const { container } = render(
      <MemoryRouter>
        <FlipCard
          indexLabel="01"
          eyebrow="KEY SERVICE"
          title="Palletization"
          description="Unitized pallet preparation and wrapping for suitable cargo."
          ctaHref="/contact"
          ctaLabel="Request quotation"
        />
      </MemoryRouter>,
    );

    const card = container.querySelector(".flip-card")!;
    expect(card).not.toHaveClass("is-flipped");
    fireEvent.click(screen.getByRole("button", { name: "Flip card to view Palletization details" }));
    expect(card).toHaveClass("is-flipped");
    expect(screen.getByRole("link", { name: "Request quotation" })).toHaveAttribute("href", "/contact");
    fireEvent.click(screen.getByRole("button", { name: "Flip Palletization card back to front" }));
    expect(card).not.toHaveClass("is-flipped");
  });

  it("collapses and restores sticky Navbar smartly on downward scroll and top-edge hover", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    );

    const header = document.querySelector("header.nav")!;
    expect(header).not.toHaveClass("is-compact");

    Object.defineProperty(window, "scrollY", { value: 220, writable: true, configurable: true });
    fireEvent.scroll(window);
    expect(header).toHaveClass("is-compact");

    fireEvent.mouseMove(window, { clientY: 60 });
    expect(header).not.toHaveClass("is-compact");

    fireEvent.mouseMove(window, { clientY: 280 });
    expect(header).toHaveClass("is-compact");

    Object.defineProperty(window, "scrollY", { value: 40, writable: true, configurable: true });
    fireEvent.scroll(window);
    expect(header).not.toHaveClass("is-compact");
  });

  it("renders the dark industrial warehouse showcase with live facility photography", () => {
    render(
      <MemoryRouter>
        <WarehouseShowcaseSection />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Built for heavy-duty industrial storage." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inspect infrastructure" })).toHaveAttribute("href", "/infrastructure");
  });

  it("advances HeroWarehouseReveal slides automatically every 3 seconds unless explicitly paused", () => {
    vi.useFakeTimers();
    const { container } = render(
      <MemoryRouter>
        <HeroWarehouseReveal slides={defaultHeroSlides} />
      </MemoryRouter>,
    );

    const slides = container.querySelectorAll(".hero-banner__slide");
    expect(slides[0]).toHaveClass("is-active");

    // Hovering over the hero section should not freeze autoplay
    fireEvent.mouseEnter(container.querySelector(".hero-reveal")!);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(slides[1]).toHaveClass("is-active");

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(slides[2]).toHaveClass("is-active");

    // Explicit pause stops automatic advance
    fireEvent.click(screen.getByRole("button", { name: "Pause background slideshow" }));
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(slides[2]).toHaveClass("is-active");
  });

  it("scrolls to the next section when clicking Scroll to explore even inside a CMS wrapper div", () => {
    const scrollIntoViewMock = vi.fn();
    render(
      <MemoryRouter>
        <main>
          <div>
            <HeroWarehouseReveal slides={defaultHeroSlides} />
          </div>
          <section data-testid="next-section">Next</section>
        </main>
      </MemoryRouter>,
    );

    const nextSection = screen.getByTestId("next-section");
    nextSection.scrollIntoView = scrollIntoViewMock;

    fireEvent.click(screen.getByRole("button", { name: /Scroll to explore/i }));
    expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
  });
});
