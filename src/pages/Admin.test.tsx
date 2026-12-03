import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  authState: { user: null as any, isAdmin: false, loading: false, error: "" },
  claims: {} as Record<string, unknown>,
  signIn: vi.fn(), getIdTokenResult: vi.fn(), signOut: vi.fn(),
  getAdminPage: vi.fn(), getAdminPageStatuses: vi.fn(), getAdminSectionCounts: vi.fn(), listAdminGallery: vi.fn(), listEnquiries: vi.fn(),
  savePageDraft: vi.fn(), publishPage: vi.fn(), unpublishPage: vi.fn(), createGalleryItems: vi.fn(),
  saveGalleryDraft: vi.fn(), publishGalleryItem: vi.fn(), deleteGalleryItem: vi.fn(),
  updateEnquiryStatus: vi.fn(), deleteEnquiry: vi.fn(), getAdminSettings: vi.fn(),
  saveSettingsDraft: vi.fn(), publishSettings: vi.fn(), refreshSiteSettings: vi.fn(),
}));

vi.mock("@/auth/AdminAuth", () => ({ AdminAuthProvider: ({ children }: any) => children, useAdminAuth: () => mocks.authState }));
vi.mock("@/lib/firebase", () => ({ auth: {}, firebaseConfigured: true }));
vi.mock("firebase/auth", () => ({ signInWithEmailAndPassword: mocks.signIn, getIdTokenResult: mocks.getIdTokenResult, signOut: mocks.signOut }));
vi.mock("@/hooks/useCms", () => ({ useSiteSettings: () => ({}), refreshSiteSettings: mocks.refreshSiteSettings }));
vi.mock("@/lib/cms", () => ({
  PAGE_SLUGS: ["home", "about", "warehouse-facilities", "infrastructure", "gallery", "contact"],
  PAGE_LABELS: { home: "Homepage", about: "About Us", "warehouse-facilities": "Warehouse Facilities", infrastructure: "Infrastructure", gallery: "Gallery", contact: "Contact Us" },
  SECTION_TYPES: ["hero", "textImage", "imageGallery", "featureCards", "statistics", "visionMission", "whyChooseUs", "callToAction", "contactInformation", "customContent"],
  getAdminPage: mocks.getAdminPage, getAdminPageStatuses: mocks.getAdminPageStatuses, getAdminSectionCounts: mocks.getAdminSectionCounts,
  listAdminGallery: mocks.listAdminGallery, listEnquiries: mocks.listEnquiries,
  savePageDraft: mocks.savePageDraft, publishPage: mocks.publishPage, unpublishPage: mocks.unpublishPage,
  createGalleryItems: mocks.createGalleryItems, saveGalleryDraft: mocks.saveGalleryDraft,
  publishGalleryItem: mocks.publishGalleryItem, deleteGalleryItem: mocks.deleteGalleryItem,
  updateEnquiryStatus: mocks.updateEnquiryStatus, deleteEnquiry: mocks.deleteEnquiry,
  getAdminSettings: mocks.getAdminSettings, saveSettingsDraft: mocks.saveSettingsDraft, publishSettings: mocks.publishSettings,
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
  mocks.getAdminSettings.mockResolvedValue({ draft: { companyName: "SUNIL INTERNATIONAL PUBLIC WAREHOUSE", companyDescription: "Warehouse storage", phone: "+91 98840 06552", secondaryPhone: "+91 63800 39746", email: "sales@sunil-international.com", mapUrl: "https://maps.app.goo.gl/225Kb2P3Hd6ZdFta8", address: "", socialLinks: {}, footerText: "Warehouse storage" }, isPublished: true });
  for (const mock of [mocks.signIn,mocks.getIdTokenResult,mocks.signOut,mocks.savePageDraft,mocks.publishPage,mocks.unpublishPage,mocks.createGalleryItems,mocks.saveGalleryDraft,mocks.publishGalleryItem,mocks.deleteGalleryItem,mocks.updateEnquiryStatus,mocks.deleteEnquiry,mocks.saveSettingsDraft,mocks.publishSettings,mocks.refreshSiteSettings]) mock.mockReset();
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
  });

  it("changes private enquiry status through the admin view", async () => {
    mocks.listEnquiries.mockResolvedValue([{ id: "e1", name: "A Customer", status: "pending", email: "customer@example.com", phone: "123", createdAt: new Date() }]);
    mocks.updateEnquiryStatus.mockResolvedValue(undefined);
    openAdmin("/admin/enquiries");
    fireEvent.change(await screen.findByLabelText("Status for A Customer"), { target: { value: "contacted" } });
    await waitFor(() => expect(mocks.updateEnquiryStatus).toHaveBeenCalledWith("e1", "contacted"));
  });
});
