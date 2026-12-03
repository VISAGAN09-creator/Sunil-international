import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { AppRoutes } from "@/App";

vi.mock("@/hooks/useCms", () => ({
  usePublishedPage: () => ({ page: null, loading: false, error: "" }),
  useSiteSettings: () => ({ companyName: "Sunil International", companyDescription: "Warehouse storage", phone: "+91 98840 06552", secondaryPhone: "+91 63800 39746", email: "sales@sunil-international.com", mapUrl: "https://maps.app.goo.gl/225Kb2P3Hd6ZdFta8", socialLinks: {}, footerText: "Warehouse storage" }),
  refreshSiteSettings: vi.fn(),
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
    ["/", "Welcome to Sunil International", "Home"],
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
    expect(screen.getByRole("heading", { level: 1, name: "Welcome to Sunil International" })).toBeInTheDocument();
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
});
