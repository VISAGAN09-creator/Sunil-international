import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import CmsPageView from "@/components/CmsPageView";
import siteDefaults from "@/lib/siteSettingsDefaults.json";

vi.mock("@/hooks/useCms", () => ({
  usePublishedPage: () => ({ page: null, loading: false, error: "" }),
  useSiteSettings: () => siteDefaults,
}));

vi.mock("@/lib/firebase", () => ({
  firebaseConfigured: false,
  db: null,
  storage: null,
}));

afterEach(() => cleanup());

describe("CmsPageView live CMS rendering", () => {
  it("displays customized Homepage pageTitle/pageDescription and 6-slide hero background carousel", () => {
    const { container } = render(
      <MemoryRouter>
        <CmsPageView
          slug="home"
          page={{
            pageTitle: "YOUR TRUSTED LOGISTICS PARTNER",
            pageDescription: "Chennai Covered & Open-Yard Warehousing",
            metaTitle: "Home",
            metaDescription: "Meta",
          }}
          sections={[
            {
              id: "hero",
              type: "hero",
              order: 0,
              heading: "Welcome to Sunil International",
              subheading: "Welcome to Sunil International",
              description: "Reliable Warehousing.",
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "YOUR TRUSTED LOGISTICS PARTNER" })).toBeInTheDocument();
    expect(screen.getByText("Chennai Covered & Open-Yard Warehousing")).toBeInTheDocument();
    const slides = container.querySelectorAll(".hero-banner__slide");
    expect(slides).toHaveLength(6);
    expect(slides[0]).toHaveClass("is-active");
    fireEvent.click(screen.getByRole("button", { name: "Next background slide" }));
    expect(slides[1]).toHaveClass("is-active");
    fireEvent.click(screen.getByRole("button", { name: "Previous background slide" }));
    expect(slides[0]).toHaveClass("is-active");
  });

  it("renders Contact enquiry form before Get in touch map/details", () => {
    const { container } = render(
      <MemoryRouter>
        <CmsPageView
          slug="contact"
          page={{
            pageTitle: "Contact Us",
            pageDescription: "Get in touch",
            metaTitle: "Contact",
            metaDescription: "Meta",
          }}
          sections={[
            { id: "intro", type: "customContent", order: 0, heading: "Warehouse enquiry intro" },
            { id: "contact", type: "contactInformation", order: 1, heading: "Get in touch" },
          ]}
        />
      </MemoryRouter>,
    );

    const sections = Array.from(container.querySelectorAll("section"));
    const formIdx = sections.findIndex((el) => el.id === "contact");
    const detailsIdx = sections.findIndex((el) => el.classList.contains("contact-details"));
    expect(formIdx).toBeGreaterThan(-1);
    expect(detailsIdx).toBeGreaterThan(formIdx);
  });
});
