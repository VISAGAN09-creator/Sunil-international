import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  authState: { user: null as { email: string; emailVerified: boolean } | null, isAdmin: false, loading: false, error: "" },
  claims: {} as Record<string, unknown>,
  signIn: vi.fn(), getIdTokenResult: vi.fn(), signOut: vi.fn(), sendEmailVerification: vi.fn(),
  getAdminPage: vi.fn(), getAdminPageStatuses: vi.fn(), getAdminSectionCounts: vi.fn(), listAdminGallery: vi.fn(), listEnquiries: vi.fn(),
  savePageDraft: vi.fn(), publishPage: vi.fn(), unpublishPage: vi.fn(), createGalleryItems: vi.fn(),
  importBuiltInGalleryItem: vi.fn(),
  saveGalleryDraft: vi.fn(), publishGalleryItem: vi.fn(), deleteGalleryItem: vi.fn(),
  updateEnquiryStatus: vi.fn(), subscribeEnquiries: vi.fn(), syncRemoteImageToProjectFolder: vi.fn(), deleteEnquiry: vi.fn(), getAdminSettings: vi.fn(),
  saveSettingsDraft: vi.fn(), publishSettings: vi.fn(), refreshSiteSettings: vi.fn(),
  invalidatePublishedPage: vi.fn(), refreshPublishedPage: vi.fn(), invalidateSiteSettings: vi.fn(),
  notifyPublishedGalleryUpdated: vi.fn(), subscribeGalleryInvalidation: vi.fn(), uploadSiteLogo: vi.fn(),
}));

vi.mock("@/auth/AdminAuth", () => ({ AdminAuthProvider: ({ children }: { children: ReactNode }) => children, useAdminAuth: () => mocks.authState }));
vi.mock("@/lib/firebase", () => ({ auth: {}, firebaseConfigured: true, storage: null }));
vi.mock("firebase/auth", () => ({ signInWithEmailAndPassword: mocks.signIn, getIdTokenResult: mocks.getIdTokenResult, signOut: mocks.signOut, sendEmailVerification: mocks.sendEmailVerification }));
vi.mock("@/hooks/useCms", () => ({
  useSiteSettings: () => ({}),
  refreshSiteSettings: mocks.refreshSiteSettings,
  invalidatePublishedPage: mocks.invalidatePublishedPage,
  refreshPublishedPage: mocks.refreshPublishedPage,
  invalidateSiteSettings: mocks.invalidateSiteSettings,
  notifyPublishedGalleryUpdated: mocks.notifyPublishedGalleryUpdated,
  subscribeGalleryInvalidation: mocks.subscribeGalleryInvalidation,
}));
vi.mock("@/lib/cms", () => ({
  PAGE_SLUGS: ["home", "about", "warehouse-facilities", "infrastructure", "gallery", "contact"],
  PAGE_LABELS: { home: "Homepage", about: "About Us", "warehouse-facilities": "Warehouse Facilities", infrastructure: "Infrastructure", gallery: "Gallery", contact: "Contact Us" },
  SECTION_TYPES: ["hero", "textImage", "imageGallery", "featureCards", "statistics", "visionMission", "whyChooseUs", "callToAction", "contactInformation", "customContent"],
  getAdminPage: mocks.getAdminPage, getAdminPageStatuses: mocks.getAdminPageStatuses, getAdminSectionCounts: mocks.getAdminSectionCounts,
  listAdminGallery: mocks.listAdminGallery, listEnquiries: mocks.listEnquiries,
  savePageDraft: mocks.savePageDraft, publishPage: mocks.publishPage, unpublishPage: mocks.unpublishPage,
  createGalleryItems: mocks.createGalleryItems, importBuiltInGalleryItem: mocks.importBuiltInGalleryItem, saveGalleryDraft: mocks.saveGalleryDraft,
  publishGalleryItem: mocks.publishGalleryItem, deleteGalleryItem: mocks.deleteGalleryItem,
  updateEnquiryStatus: mocks.updateEnquiryStatus, subscribeEnquiries: mocks.subscribeEnquiries, syncRemoteImageToProjectFolder: mocks.syncRemoteImageToProjectFolder, deleteEnquiry: mocks.deleteEnquiry,
  getAdminSettings: mocks.getAdminSettings, saveSettingsDraft: mocks.saveSettingsDraft, publishSettings: mocks.publishSettings,
  uploadSiteLogo: mocks.uploadSiteLogo,
}));

import AdminRoutes from "@/pages/Admin";

const page = { pageTitle: "About Us", pageDescription: "About the company", metaTitle: "About", metaDescription: "About details" };
const section = { id: "intro", type: "customContent", isPublished: true, published: { order: 0, heading: "Company profile", description: "Current copy" }, draft: { order: 0, heading: "Company profile", description: "Current copy" } };

function openAdmin(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/admin/*" element={<AdminRoutes />} /></Routes></MemoryRouter>);
}

beforeEach(() => {
  Object.assign(mocks.authState, { user: { email: "sales@sunil-international.com", emailVerified: true }, isAdmin: true, loading: false, error: "" });
  mocks.claims = { admin: true };
  mocks.getAdminPage.mockResolvedValue({ page: { ...page }, sections: [{ ...section, draft: { ...section.draft }, published: { ...section.published } }], isPublished: true, exists: true });
  mocks.getAdminPageStatuses.mockResolvedValue([]); mocks.getAdminSectionCounts.mockResolvedValue({ published: 0, drafts: 0 }); mocks.listAdminGallery.mockResolvedValue([]); mocks.listEnquiries.mockResolvedValue([]);
  mocks.getAdminSettings.mockResolvedValue({
    draft: {
      companyName: "SUNIL INTERNATIONAL PUBLIC WAREHOUSE",
      companyDescription: "Warehouse storage",
      navWordmark: "Sunil International Public Warehouse",
      navCtaText: "Get in touch",
      navCtaUrl: "/contact",
      actionBarText: "Enquire about storage",
      logoUrl: "/images/sunillogo.png",
      logoStoragePath: "",
      phone: "+91 98840 06552",
      secondaryPhone: "+91 63800 39746",
      email: "sales@sunil-international.com",
      mapUrl: "https://maps.app.goo.gl/225Kb2P3Hd6ZdFta8",
      address: "Shed A2/A3, Puzhal Village, Madhavaram, Chennai – 600066.",
      locationsText: "Puzhal and Manali, Chennai, Tamil Nadu, India.",
      managingDirector: "K. Sunil Karunakaran",
      websiteUrl: "www.sunil-international.com",
      socialLinks: {},
      footerTagline: "Sunil International – Welcome to Sunil International.",
      footerText: "Warehouse storage",
      copyrightText: "SUNIL INTERNATIONAL (PUBLIC WAREHOUSE)",
    },
    isPublished: true,
  });
  mocks.refreshPublishedPage.mockResolvedValue(null);
  for (const mock of [mocks.signIn,mocks.getIdTokenResult,mocks.signOut,mocks.savePageDraft,mocks.publishPage,mocks.unpublishPage,mocks.createGalleryItems,mocks.importBuiltInGalleryItem,mocks.saveGalleryDraft,mocks.publishGalleryItem,mocks.deleteGalleryItem,mocks.updateEnquiryStatus,mocks.subscribeEnquiries,mocks.syncRemoteImageToProjectFolder,mocks.deleteEnquiry,mocks.saveSettingsDraft,mocks.publishSettings,mocks.refreshSiteSettings,mocks.invalidatePublishedPage,mocks.refreshPublishedPage,mocks.uploadSiteLogo]) mock.mockReset();
});
afterEach(() => cleanup());

describe("administrator dashboard", () => {
  it("blocks a signed-in account without the administrator claim", () => {
    Object.assign(mocks.authState, { isAdmin: false });
    openAdmin("/admin");
    expect(screen.getByRole("heading", { name: "Administrator access required" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).not.toBeInTheDocument();
  });

  it("rejects login until the verified administrator claim is present", async () => {
    Object.assign(mocks.authState, { user: null, isAdmin: false });
    mocks.signIn.mockResolvedValue({ user: { email: "sales@sunil-international.com", emailVerified: true } });
    mocks.getIdTokenResult.mockResolvedValue({ claims: {} });
    openAdmin("/admin/login");
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "not-displayed" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("This account has not been provisioned as an administrator.")).toBeInTheDocument();
    expect(mocks.signOut).toHaveBeenCalled();
  });

  it("saves page drafts without publishing and publishes edited sections", async () => {
    openAdmin("/admin/pages/about");
    fireEvent.change(await screen.findByLabelText("SEO title"), { target: { value: "Updated About" } });
    fireEvent.change(screen.getByLabelText("Heading"), { target: { value: "Updated profile" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(mocks.savePageDraft).toHaveBeenCalled());
    expect(mocks.publishPage).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Publish page" }));
    await waitFor(() => expect(mocks.publishPage).toHaveBeenCalledWith("about", expect.objectContaining({ metaTitle: "Updated About" }), [expect.objectContaining({ draft: expect.objectContaining({ heading: "Updated profile" }) })]));
  });

  it("uploads a gallery image as a draft", async () => {
    mocks.createGalleryItems.mockResolvedValue(undefined);
    openAdmin("/admin/gallery");
    const input = await screen.findByLabelText("Upload images");
    fireEvent.change(input, { target: { files: [new File(["image"], "warehouse.png", { type: "image/png" })] } });
    expect(await screen.findByText("1 image uploaded as drafts.")).toBeInTheDocument();
    expect(mocks.createGalleryItems).toHaveBeenCalledWith(expect.any(Array), "Warehouse Exterior & Premises");
    expect(screen.getAllByRole("button", { name: "Publish changes" })).toHaveLength(32);
    fireEvent.click(screen.getByRole("button", { name: /Forklift & Material Handling/i }));
    expect(screen.getAllByRole("button", { name: "Publish changes" })).toHaveLength(3);
    expect(screen.getAllByLabelText("Title")).toHaveLength(3);
    expect(screen.getAllByLabelText("Description")).toHaveLength(3);
    expect(screen.getAllByLabelText("Alt text")).toHaveLength(3);
    expect(screen.getAllByLabelText("Category")).toHaveLength(3);
    expect(screen.getAllByLabelText("Replace image")).toHaveLength(3);
  });

  it("changes private enquiry status through the admin view", async () => {
    mocks.listEnquiries.mockResolvedValue([{ id: "e1", name: "A Customer", status: "pending", email: "customer@example.com", phone: "123", createdAt: new Date() }]);
    mocks.updateEnquiryStatus.mockResolvedValue(undefined);
    openAdmin("/admin/enquiries");
    fireEvent.change(await screen.findByLabelText("Status for A Customer"), { target: { value: "contacted" } });
    await waitFor(() => expect(mocks.updateEnquiryStatus).toHaveBeenCalledWith("e1", "contacted"));
  });

  it("updates and publishes header, address, and footer settings across the website", async () => {
    mocks.publishSettings.mockResolvedValue(undefined);
    mocks.refreshSiteSettings.mockResolvedValue({});
    openAdmin("/admin/settings");
    fireEvent.change(await screen.findByLabelText("Navbar wordmark"), { target: { value: "Sunil Warehousing" } });
    fireEvent.change(screen.getByLabelText("Street address"), { target: { value: "New Puzhal Address" } });
    fireEvent.change(screen.getByLabelText("Footer tagline"), { target: { value: "Updated tagline" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish settings" }));
    await waitFor(() => expect(mocks.publishSettings).toHaveBeenCalledWith(expect.objectContaining({
      navWordmark: "Sunil Warehousing",
      address: "New Puzhal Address",
      footerTagline: "Updated tagline",
    })));
    await waitFor(() => expect(mocks.refreshSiteSettings).toHaveBeenCalled());
  });

  it("keeps Homepage Page heading synced with the Hero Banner heading on publish", async () => {
    mocks.getAdminPage.mockResolvedValue({
      page: { pageTitle: "Welcome to Sunil International", pageDescription: "Welcome to Sunil International", metaTitle: "Home", metaDescription: "Desc" },
      sections: [{
        id: "hero",
        type: "hero",
        isPublished: true,
        published: { order: 0, heading: "Welcome to Sunil International", subheading: "Welcome to Sunil International", description: "Reliable Warehousing." },
        draft: { order: 0, heading: "Welcome to Sunil International", subheading: "Welcome to Sunil International", description: "Reliable Warehousing." },
      }],
      isPublished: true,
      exists: true,
    });
    openAdmin("/admin/pages/home");
    fireEvent.change(await screen.findByLabelText("Page heading"), { target: { value: "YOUR TRUSTED LOGISTICS PARTNER" } });
    expect(screen.getByText(/Hero Background Slideshow \(6 slides\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+ Add slide" }));
    expect(screen.getByText(/Hero Background Slideshow \(7 slides\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Publish page" }));
    await waitFor(() => expect(mocks.publishPage).toHaveBeenCalledWith(
      "home",
      expect.objectContaining({ pageTitle: "YOUR TRUSTED LOGISTICS PARTNER" }),
      [expect.objectContaining({
        id: "hero",
        draft: expect.objectContaining({
          heading: "YOUR TRUSTED LOGISTICS PARTNER",
          items: expect.arrayContaining([expect.objectContaining({ imageUrl: "/images/warehouse/photo-08.webp" })]),
        }),
      })],
    ));
  });

  it("blocks invalid settings URLs or emails before sending to Firestore", async () => {
    openAdmin("/admin/settings");
    fireEvent.change(await screen.findByLabelText("Google Maps URL"), { target: { value: "http://insecure.example" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish settings" }));
    expect(await screen.findByText("Google Maps URL must start with https://.")).toBeInTheDocument();
    expect(mocks.publishSettings).not.toHaveBeenCalled();
  });

  it("renders dashboard stats and quick actions", async () => {
    mocks.getAdminPageStatuses.mockResolvedValue([{ slug: "home", pageTitle: "Home", isPublished: true, updatedAt: null }]);
    mocks.getAdminSectionCounts.mockResolvedValue({ published: 7, drafts: 1 });
    mocks.listEnquiries.mockResolvedValue([{ id: "e1", status: "pending" }]);
    openAdmin("/admin");
    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Edit Homepage/i })).toHaveAttribute("href", "/admin/pages/home");
    expect(screen.getByRole("link", { name: /Edit Logo, Header & Footer/i })).toHaveAttribute("href", "/admin/settings");
    expect(screen.getByRole("link", { name: /Manage Gallery/i })).toHaveAttribute("href", "/admin/gallery");
    expect(screen.getByRole("link", { name: /View Enquiries/i })).toHaveAttribute("href", "/admin/enquiries");
  });
});
