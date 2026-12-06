import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { AppRoutes } from "@/App";

vi.mock("@/hooks/useCms", () => ({
  usePublishedPage: () => ({ page: null, loading: false, error: "" }),
  useSiteSettings: () => ({ companyName: "Sunil International", companyDescription: "Warehouse storage", phone: "+91 98840 06552", secondaryPhone: "+91 63800 39746", email: "sales@sunil-international.com", mapUrl: "https://maps.app.goo.gl/225Kb2P3Hd6ZdFta8", socialLinks: {}, footerText: "Warehouse storage" }),
  refreshSiteSettings: vi.fn(),
  invalidatePublishedPage: vi.fn(),
  refreshPublishedPage: vi.fn(),
  prefetchPublishedRoute: vi.fn(),
}));
vi.mock("@/lib/firebase", () => ({ firebaseConfigured: false, auth: null, db: null, storage: null }));

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  window.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("corporate page routes", () => {
  it.each([
    ["/", "Your Trusted Warehousing Partner in Chennai", "Home"],
    ["/about", "About Sunil International", "About Us"],
    ["/warehouse-facilities", "Warehouse Facilities", "Warehouse Facilities"],
    ["/infrastructure", "Infrastructure & Operational Excellence", "Infrastructure"],
    ["/gallery", "Gallery", "Gallery"],
    ["/contact", "Contact Us", "Contact Us"],
  ])("renders %s as its own page", (path, heading, navLabel) => {
    render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    const navigation = within(screen.getByRole("navigation", { name: "Main navigation" }));
    expect(navigation.getByRole("link", { name: navLabel })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Chat on WhatsApp" })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/wa\.me\/919884006552/));
  });

  it("renders a branded not found page", () => {
    render(<MemoryRouter initialEntries={["/missing"]}><AppRoutes /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "We couldn’t find that page." })).toBeInTheDocument();
  });

  it("navigates between pages and responds to browser history", async () => {
    window.history.replaceState({}, "", "/");
    render(<BrowserRouter><AppRoutes /></BrowserRouter>);
    fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "About Us" }));
    expect(window.location.pathname).toBe("/about");
    expect(screen.getByRole("heading", { level: 1, name: "About Sunil International" })).toBeInTheDocument();
    window.history.back();
    await waitFor(() => expect(window.location.pathname).toBe("/"));
    expect(screen.getByRole("heading", { level: 1, name: "Your Trusted Warehousing Partner in Chennai" })).toBeInTheDocument();
  });

  it("closes the responsive menu after selecting a route", () => {
    render(<MemoryRouter initialEntries={["/"]}><AppRoutes /></MemoryRouter>);
    const header = document.querySelector("header.nav")!;
    header.classList.add("is-open");
    document.body.classList.add("nav-locked");
    fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Contact Us" }));
    expect(header).not.toHaveClass("is-open");
    expect(document.body).not.toHaveClass("nav-locked");
  });

  it("toggles the mobile navigation menu and closes on Escape", () => {
    render(<MemoryRouter initialEntries={["/"]}><AppRoutes /></MemoryRouter>);
    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    const header = document.querySelector("header.nav")!;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-label", "Close navigation menu");
    expect(header).toHaveClass("is-open");
    expect(document.body).toHaveClass("nav-locked");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(header).not.toHaveClass("is-open");
    expect(document.body).not.toHaveClass("nav-locked");
  });

  it("navigates via homepage action buttons and opens gallery lightbox", () => {
    render(<MemoryRouter initialEntries={["/"]}><AppRoutes /></MemoryRouter>);
    fireEvent.click(screen.getByRole("link", { name: "Explore Our Facilities" }));
    expect(screen.getByRole("heading", { level: 1, name: "Warehouse Facilities" })).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Home" }));
    fireEvent.click(screen.getByRole("link", { name: "View the gallery" }));
    expect(screen.getByRole("heading", { level: 1, name: "Gallery" })).toBeInTheDocument();

    const photoButton = screen.getAllByRole("button", { name: /Open photograph:/i })[0];
    fireEvent.click(photoButton);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Get in touch" }));
    expect(screen.getByRole("heading", { level: 1, name: "Contact Us" })).toBeInTheDocument();
  });

  it("switches gallery category filters and verifies all homepage section links", () => {
    render(<MemoryRouter initialEntries={["/"]}><AppRoutes /></MemoryRouter>);

    for (const [linkName, expectedHeading] of [
      ["Request a Warehouse Quotation", "Contact Us"],
      ["About the company", "About Sunil International"],
      ["Explore all warehouse facilities", "Warehouse Facilities"],
    ] as const) {
      fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Home" }));
      fireEvent.click(screen.getAllByRole("link", { name: linkName })[0]);
      expect(screen.getByRole("heading", { level: 1, name: expectedHeading })).toBeInTheDocument();
    }

    fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Gallery" }));
    const forkliftCategory = screen.getByRole("button", { name: "Forklift & Material Handling" });
    fireEvent.click(forkliftCategory);
    expect(forkliftCategory).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button", { name: /Open photograph:/i })).toHaveLength(3);

    const containerCategory = screen.getByRole("button", { name: "Container De-stuffing Operations" });
    fireEvent.click(containerCategory);
    expect(containerCategory).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button", { name: /Open photograph:/i })).toHaveLength(3);

    for (const categoryName of [
      "Warehouse Exterior & Premises",
      "Covered Warehouse Facilities",
      "Open Yard Storage",
      "Cargo Loading & Unloading",
      "Bulk Cargo Handling",
      "Warehouse Team & Operations",
    ]) {
      const btn = screen.getByRole("button", { name: categoryName });
      fireEvent.click(btn);
      expect(screen.getAllByRole("button", { name: /Open photograph:/i }).length).toBeGreaterThanOrEqual(3);
    }

    const allPhotos = screen.getByRole("button", { name: "All photographs" });
    fireEvent.click(allPhotos);
    expect(allPhotos).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button", { name: /Open photograph:/i })).toHaveLength(32);

    fireEvent.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Contact Us" }));
    const enquiryHeading = screen.getByRole("heading", { name: /Enquire about storage/i });
    const directionsLink = screen.getByRole("link", { name: /Get directions/i });
    expect(enquiryHeading.compareDocumentPosition(directionsLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTitle(/Google Maps location/i)).toBeInTheDocument();
    expect(directionsLink).toHaveAttribute("href", "https://maps.app.goo.gl/225Kb2P3Hd6ZdFta8");
    expect(screen.getByText("Puzhal and Manali, Chennai, Tamil Nadu, India.")).toBeInTheDocument();
  }, 15000);
});
