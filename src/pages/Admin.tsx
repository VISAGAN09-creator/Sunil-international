import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { getIdTokenResult, sendEmailVerification, signInWithEmailAndPassword, signOut } from "firebase/auth";
import "@/admin-login.css";
import { auth, firebaseConfigured } from "@/lib/firebase";
import { AdminAuthProvider, useAdminAuth } from "@/auth/AdminAuth";
import CmsPageView from "@/components/CmsPageView";
import ManagedImage from "@/components/ManagedImage";
import {
  PAGE_LABELS, PAGE_SLUGS, SECTION_TYPES, deleteEnquiry, deleteGalleryItem,
  getAdminPage, getAdminPageStatuses, getAdminSectionCounts, getAdminSettings,
  importBuiltInGalleryItem, listAdminGallery,
  listAllEnquiriesForExport, listEnquiries, publishGalleryItem, publishPage, publishSettings,
  saveGalleryDraft, savePageDraft, saveSettingsDraft, subscribeEnquiries, syncRemoteImageToProjectFolder, unpublishPage,
  updateEnquiryStatus, uploadCmsImage, uploadSiteLogo, createGalleryItems,
  type CmsSection, type ContentItem, type GalleryFields, type PageFields, type SiteSettings, type SectionData, type SectionType,
} from "@/lib/cms";
import siteDefaults from "@/lib/siteSettingsDefaults.json";
import { companyWarehousePhotos, defaultHeroSlides, galleryCategories, resolveHeroSlides } from "@/lib/warehousePhotos";
import { invalidatePublishedPage, invalidateSiteSettings, notifyPublishedGalleryUpdated, refreshPublishedPage, refreshSiteSettings, useSiteSettings } from "@/hooks/useCms";

const initialAdminEmail = "sales@sunil-international.com";
const categories: readonly string[] = galleryCategories;

function Notice({ message, error = false }: { message: string; error?: boolean }) {
  return message ? <p className={`admin-notice${error ? " is-error" : " is-success"}`} role={error ? "alert" : "status"}>{message}</p> : null;
}

function AdminLogin() {
  const { user, isAdmin } = useAdminAuth();
  const settings = useSiteSettings();
  const navigate = useNavigate();
  const [email, setEmail] = useState(initialAdminEmail);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  if (isAdmin) return <Navigate to="/admin" replace />;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!auth) { setError(true); setMessage("Firebase is not configured. Enter the Firebase Web app values in .env."); return; }
    setBusy(true); setMessage(""); setError(false);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const token = await getIdTokenResult(credential.user, true);
      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user);
          await signOut(auth);
          throw new Error(`Verification email sent to ${credential.user.email ?? email.trim()}. Check your inbox, click the link, then run admin provisioning and sign in again.`);
        } catch (verifyError) {
          await signOut(auth);
          if (verifyError instanceof Error && verifyError.message.startsWith("Verification email sent")) throw verifyError;
          throw new Error("This account's email is not verified yet in Firebase Authentication.");
        }
      }
      if (token.claims.admin !== true) {
        await signOut(auth);
        throw new Error("This account has not been provisioned as an administrator.");
      }
      navigate("/admin", { replace: true });
    } catch (reason: unknown) {
      setError(true);
      const code = typeof (reason as { code?: unknown })?.code === "string" ? (reason as { code: string }).code : "";
      if (reason instanceof Error && (reason.message.includes("provisioned") || reason.message.includes("verified"))) {
        setMessage(reason.message);
      } else if (code === "auth/operation-not-allowed") {
        setMessage("Email/Password sign-in is not enabled in Firebase Console → Authentication → Sign-in method.");
      } else if (code === "auth/too-many-requests") {
        setMessage("Too many failed attempts. Wait a few minutes or reset the password in Firebase Console.");
      } else if (code === "auth/network-request-failed") {
        setMessage("Network error reaching Firebase Authentication. Check your internet connection.");
      } else {
        setMessage("Sign-in failed. Check your email and password in Firebase Console → Authentication.");
      }
    } finally { setBusy(false); }
  };
  return <main className="admin-login">
    <aside className="admin-login-brand-panel">
      <Link to="/" className="admin-brand admin-login-brand">
        <ManagedImage path={settings.logoStoragePath || undefined} src={settings.logoUrl || "/images/sunillogo.png"} alt="" />
        <span>SUNIL INTERNATIONAL<small>Website CMS</small></span>
      </Link>
    </aside>
    <section className="admin-login-panel" aria-labelledby="admin-login-title">
      <div className="admin-login-content">
        <h1 id="admin-login-title">Sign in</h1>
        <p className="admin-login-description">Use the provisioned administrator account.</p>
        {!firebaseConfigured && <Notice message="Firebase is not configured. Add the Firebase Web app values to .env, then restart the app." error />}
        {user && !isAdmin && <Notice message="This signed-in account does not have the verified administrator claim." error />}
        <form className="admin-form admin-login-form" onSubmit={submit}>
          <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button className="btn btn--primary" disabled={busy || !firebaseConfigured}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <Notice message={message} error={error} />
        <Link className="admin-back admin-login-return" to="/">Return to website</Link>
      </div>
    </section>
  </main>;
}

function RequireAdmin() {
  const { user, isAdmin, loading, error } = useAdminAuth();
  if (loading) return <main className="admin-state" aria-live="polite">Verifying administrator access…</main>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <main className="admin-state"><h1>Administrator access required</h1><p>{error || "This account is not provisioned for the admin dashboard."}</p><button className="btn btn--secondary" onClick={() => auth && signOut(auth)}>Sign out</button></main>;
  return <AdminLayout />;
}

function AdminLayout() {
  const user = useAdminAuth().user;
  const settings = useSiteSettings();
  return <div className="admin-shell">
    <aside className="admin-sidebar"><Link to="/admin" className="admin-brand"><ManagedImage path={settings.logoStoragePath || undefined} src={settings.logoUrl || "/images/sunillogo.png"} alt="" /><span>Sunil International<small>Website CMS</small></span></Link>
      <nav aria-label="Admin navigation">
        {[["/admin", "Overview"], ["/admin/pages", "Website pages"], ["/admin/gallery", "Gallery"], ["/admin/enquiries", "Enquiries"], ["/admin/settings", "Header, Footer & Settings"]].map(([to, label]) => <NavLink key={to} to={to} end={to === "/admin"}>{label}</NavLink>)}
      </nav>
      <div className="admin-sidebar-foot"><span title={user?.email ?? "Administrator"}>{user?.email}</span><button className="admin-text-button" onClick={() => auth && signOut(auth)}>Sign out</button><Link to="/">View website ↗</Link></div>
    </aside>
    <main className="admin-main"><Outlet /></main>
  </div>;
}

type AdminPageSummary = { slug: string; pageTitle: string; isPublished: boolean; updatedAt: unknown };
type AdminEnquiryRecord = {
  id: string;
  name?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  goodsType?: string;
  storageDuration?: string;
  requiredSpace?: string;
  message?: string;
  status?: string;
  emailStatus?: string;
  emailSentTo?: string;
  emailError?: string;
};
type AdminGalleryRecord = {
  id: string;
  isBuiltIn?: boolean;
  isPublished: boolean;
  published?: unknown;
  draft: GalleryFields;
};
type AdminDashboardState = {
  pages: AdminPageSummary[];
  sections: { published: number; drafts: number };
  gallery: Array<{ id: string }>;
  enquiries: AdminEnquiryRecord[];
};

function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardState | null>(null); const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    Promise.all([getAdminPageStatuses(), getAdminSectionCounts(), listAdminGallery(), listEnquiries()]).then(([pages, sections, gallery, enquiries]) => {
      if (!active) return;
      setData({ pages, sections, gallery, enquiries: enquiries as AdminEnquiryRecord[] });
      if (firebaseConfigured && typeof subscribeEnquiries === "function") {
        try {
          unsubscribe = subscribeEnquiries((liveEnquiries) => {
            if (active) setData((current) => (current ? { ...current, enquiries: liveEnquiries as AdminEnquiryRecord[] } : current));
          });
        } catch {
          /* Live listener falls back to the fetched summary when Firestore is unavailable. */
        }
      }
    }).catch(() => { if (active) setError("Dashboard summary could not be loaded. Check that Firestore rules are deployed and your admin claim is active."); });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  const pending = data?.enquiries.filter((item) => item.status === "pending").length ?? 0;
  const galleryCount = data
    ? new Set([...data.gallery.map((item) => item.id), ...companyWarehousePhotos.map((photo) => photo.id)]).size
    : 0;
  return <>
    <header className="admin-heading"><div><p className="eyebrow">Workspace</p><h1>Dashboard</h1><p>Manage every section across all 6 website pages, logo, header, footer, gallery, and incoming enquiries.</p></div></header>
    <Notice message={error} error />
    {!data ? <div className="admin-panel" aria-live="polite">Loading dashboard…</div> : <>
      <div className="admin-stats">
        <article><span>Website pages</span><strong>{data.pages.length}</strong></article>
        <article><span>Published sections</span><strong>{data.sections.published}</strong></article>
        <article><span>Draft sections</span><strong>{data.sections.drafts}</strong></article>
        <article><span>Gallery images</span><strong>{galleryCount}</strong></article>
        <article><span>New enquiries</span><strong>{pending}</strong></article>
      </div>
      <section className="admin-panel"><div className="admin-panel-head"><div><h2>Quick actions</h2></div></div><div className="admin-quick-links">
        <Link to="/admin/pages/home">Edit Homepage <span>→</span></Link><Link to="/admin/settings">Edit Logo, Header &amp; Footer <span>→</span></Link><Link to="/admin/pages">Edit All 6 Pages <span>→</span></Link><Link to="/admin/pages/contact">Edit Contact &amp; Map <span>→</span></Link><Link to="/admin/gallery">Manage Gallery <span>→</span></Link><Link to="/admin/enquiries">View Enquiries <span>→</span></Link>
      </div></section>
      <section className="admin-panel"><div className="admin-panel-head"><h2>All 6 website pages</h2><Link to="/admin/pages">Open page list</Link></div><div className="admin-page-list">{data.pages.map((page) => <Link key={page.slug} to={`/admin/pages/${page.slug}`}><span><strong>{PAGE_LABELS[page.slug]}</strong><small>{page.pageTitle}</small></span><span className={`admin-status ${page.isPublished ? "published" : "draft"}`}>{page.isPublished ? "Published" : "Draft"}</span><span className="admin-row-action">Edit →</span></Link>)}</div></section>
    </>}
  </>;
}

function AdminPageList() {
  const [pages, setPages] = useState<AdminPageSummary[] | null>(null); const [error, setError] = useState("");
  useEffect(() => { getAdminPageStatuses().then(setPages).catch(() => setError("Pages could not be loaded.")); }, []);
  return <><header className="admin-heading"><div><p className="eyebrow">Content</p><h1>Website pages</h1><p>Edit the structured content used by all 6 public website pages.</p></div></header><Notice message={error} error />
    {!pages ? <div className="admin-panel">Loading pages…</div> : <div className="admin-panel admin-page-list">{pages.map((page) => <Link key={page.slug} to={`/admin/pages/${page.slug}`}><span><strong>{PAGE_LABELS[page.slug]}</strong><small>{page.pageTitle}</small></span><span className={`admin-status ${page.isPublished ? "published" : "draft"}`}>{page.isPublished ? "Published" : "Draft"}</span><span className="admin-row-action">Edit →</span></Link>)}</div>}
  </>;
}

const sectionLabels: Record<string, string> = { hero: "Hero Banner", textImage: "Text and Image", imageGallery: "Image Gallery", featureCards: "Feature Cards", statistics: "Statistics", visionMission: "Vision and Mission", whyChooseUs: "Why Choose Us", callToAction: "Call to Action", contactInformation: "Contact Information", customContent: "Custom Content" };
const addSection = (type: SectionType, order: number): CmsSection => ({ id: crypto.randomUUID(), type, isPublished: false, publish: true, draft: { order, heading: sectionLabels[type], description: "", items: [] } });
const ITEM_SECTION_TYPES = ["featureCards", "statistics", "visionMission", "whyChooseUs", "contactInformation"] as const;

function SectionItemsEditor({ type, items = [], onChange }: { type: SectionType; items?: ContentItem[]; onChange: (next: ContentItem[]) => void }) {
  const hasValueField = type === "statistics" || type === "visionMission";
  const updateItem = (index: number, patch: Partial<ContentItem>) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  };
  const removeItem = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };
  const addItem = () => {
    onChange([...items, hasValueField ? { value: "", title: "", description: "" } : { title: "", description: "" }]);
  };

  return (
    <div className="admin-items-editor">
      <div className="admin-items-head">
        <span className="admin-field">Section items ({items.length})</span>
        <button type="button" className="btn btn--secondary btn--sm" onClick={addItem}>+ Add item</button>
      </div>
      {items.map((item, index) => (
        <div className={`admin-item-row${hasValueField ? " has-value" : ""}`} key={index}>
          {hasValueField && (
            <label className="admin-field">
              {type === "statistics" ? "Value / Figure" : "Label"}
              <input value={item.value ?? ""} onChange={(event) => updateItem(index, { value: event.target.value })} />
            </label>
          )}
          <label className="admin-field">
            Title
            <input value={item.title ?? ""} onChange={(event) => updateItem(index, { title: event.target.value })} />
          </label>
          <label className="admin-field">
            Description
            <input value={item.description ?? ""} onChange={(event) => updateItem(index, { description: event.target.value })} />
          </label>
          <button type="button" className="admin-text-button danger" onClick={() => removeItem(index)}>Remove</button>
        </div>
      ))}
    </div>
  );
}

function WarehousePhotoPicker({
  onSelect,
}: {
  onSelect: (photo: { imageUrl: string; imageStoragePath: string; altText: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState("All photographs");
  const visible = companyWarehousePhotos.filter(
    (photo) => filterCategory === "All photographs" || photo.category === filterCategory,
  );
  return (
    <div className="admin-photo-picker wide">
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setOpen((value) => !value)}>
        {open ? "Close warehouse photo library" : `Choose from warehouse photo library (${companyWarehousePhotos.length})`}
      </button>
      {open && (
        <div className="admin-photo-picker-panel">
          <div className="admin-gallery-filters">
            <button type="button" aria-pressed={filterCategory === "All photographs"} onClick={() => setFilterCategory("All photographs")}>
              All ({companyWarehousePhotos.length})
            </button>
            {categories.map((category) => (
              <button key={category} type="button" aria-pressed={filterCategory === category} onClick={() => setFilterCategory(category)}>
                {category}
              </button>
            ))}
          </div>
          <div className="admin-photo-picker-grid">
            {visible.map((photo) => (
              <button
                key={photo.id}
                type="button"
                className="admin-photo-picker-item"
                onClick={() => {
                  onSelect({ imageUrl: photo.src, imageStoragePath: "", altText: photo.alt });
                  setOpen(false);
                }}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                <span>{photo.title || photo.alt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HeroSlidesEditor({
  slides,
  slug,
  sectionId,
  busy,
  onBusyChange,
  onStatus,
  onError,
  onChange,
}: {
  slides: ContentItem[];
  slug: string;
  sectionId: string;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onStatus: (message: string) => void;
  onError: (message: string) => void;
  onChange: (nextSlides: ContentItem[]) => void;
}) {
  const updateSlide = (index: number, patch: Partial<ContentItem>) => {
    onChange(slides.map((slide, idx) => (idx === index ? { ...slide, ...patch } : slide)));
  };
  const moveSlide = (index: number, direction: number) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const removeSlide = (index: number) => {
    if (slides.length <= 1) return;
    onChange(slides.filter((_, idx) => idx !== index));
  };
  const addBlankSlide = () => {
    const fallback = companyWarehousePhotos[slides.length % companyWarehousePhotos.length];
    onChange([
      ...slides,
      {
        title: fallback.title || `Slide ${slides.length + 1}`,
        imageUrl: fallback.src,
        altText: fallback.alt,
      },
    ]);
  };
  const resetDefaults = () => {
    onChange(defaultHeroSlides.map((slide) => ({ title: slide.title, imageUrl: slide.imageUrl, altText: slide.altText })));
    onStatus("Loaded 6 warehouse slideshow photographs. Click Publish page to push live.");
  };

  return (
    <div className="admin-hero-slides wide">
      <div className="admin-items-head">
        <div>
          <span className="admin-field">Hero Background Slideshow ({slides.length} slides)</span>
          <p className="admin-muted">Background photos crossfade automatically every 5 seconds behind the hero banner text.</p>
        </div>
        <div className="admin-hero-slides-actions">
          <button type="button" className="btn btn--secondary btn--sm" onClick={resetDefaults}>Load 6 warehouse slides</button>
          <button type="button" className="btn btn--secondary btn--sm" disabled={slides.length >= 12} onClick={addBlankSlide}>+ Add slide</button>
        </div>
      </div>
      <div className="admin-hero-slide-list">
        {slides.map((slide, index) => (
          <div className="admin-hero-slide-card" key={`${index}-${slide.title}`}>
            <div className="admin-hero-slide-thumb">
              <ManagedImage path={slide.imageStoragePath} src={slide.imageUrl} alt={slide.altText || slide.title || `Slide ${index + 1}`} />
            </div>
            <div className="admin-hero-slide-body">
              <div className="admin-section-top">
                <span className="eyebrow">Slide {index + 1}</span>
                <div className="admin-icon-actions">
                  <button type="button" aria-label={`Move slide ${index + 1} up`} disabled={index === 0} onClick={() => moveSlide(index, -1)}>↑</button>
                  <button type="button" aria-label={`Move slide ${index + 1} down`} disabled={index === slides.length - 1} onClick={() => moveSlide(index, 1)}>↓</button>
                  <button type="button" disabled={slides.length <= 1} onClick={() => removeSlide(index)}>Remove</button>
                </div>
              </div>
              <div className="admin-hero-slide-fields">
                <label className="admin-field">
                  Slide label
                  <input value={slide.title ?? ""} onChange={(event) => updateSlide(index, { title: event.target.value })} />
                </label>
                <label className="admin-field">
                  Slide image URL
                  <input value={slide.imageUrl ?? ""} onChange={(event) => updateSlide(index, { imageUrl: event.target.value, imageStoragePath: "" })} />
                </label>
                <label className="admin-field wide">
                  Slide alt text
                  <input value={slide.altText ?? ""} onChange={(event) => updateSlide(index, { altText: event.target.value })} />
                </label>
                <label className="admin-field">
                  Upload slide photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={busy}
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      onBusyChange(true);
                      onError("");
                      try {
                        const uploaded = await uploadCmsImage(file, `website/pages/${slug}/${sectionId}/${crypto.randomUUID()}`);
                        updateSlide(index, {
                          imageUrl: uploaded.localImageUrl || uploaded.imageUrl,
                          imageStoragePath: "",
                        });
                        onStatus(`Slide ${index + 1} image uploaded. Save draft or publish page to apply.`);
                      } catch (reason) {
                        onError(reason instanceof Error ? reason.message : "Slide image upload failed.");
                      } finally {
                        onBusyChange(false);
                        event.target.value = "";
                      }
                    }}
                  />
                </label>
                <div className="admin-hero-slide-picker">
                  <WarehousePhotoPicker
                    onSelect={(chosen) => {
                      updateSlide(index, { imageUrl: chosen.imageUrl, imageStoragePath: "", altText: chosen.altText });
                      onStatus(`Slide ${index + 1} updated from warehouse library. Save draft or publish page to apply.`);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PageEditor() {
  const { slug = "" } = useParams();
  const validSlug = (PAGE_SLUGS as readonly string[]).includes(slug);
  const [page, setPage] = useState<PageFields>({ pageTitle: "", pageDescription: "", metaTitle: "", metaDescription: "" });
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [isPublished, setIsPublished] = useState(false); const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!validSlug) { setLoading(false); return; }
    let active = true;
    getAdminPage(slug).then((result) => { if (active) { setPage(result.page); setSections(result.sections); setIsPublished(result.isPublished); setLoading(false); } })
      .catch(() => { if (active) { setError("This page could not be loaded."); setLoading(false); } });
    return () => { active = false; };
  }, [slug, validSlug]);
  useEffect(() => { if (!dirty) return; const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; }; window.addEventListener("beforeunload", beforeUnload); return () => window.removeEventListener("beforeunload", beforeUnload); }, [dirty]);
  useEffect(() => {
    if (!dirty) return;
    const confirmNavigation = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target || link.origin !== window.location.origin || window.confirm("You have unsaved changes. Leave this page?")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    document.addEventListener("click", confirmNavigation, true);
    return () => document.removeEventListener("click", confirmNavigation, true);
  }, [dirty]);
  const editSection = (id: string, update: Partial<SectionData>) => {
    setDirty(true);
    setSections((current) => current.map((section) => section.id === id ? { ...section, draft: { ...section.draft, ...update } } : section));
    if (slug === "home") {
      const target = sections.find((section) => section.id === id);
      if (target?.type === "hero") {
        setPage((current) => ({
          ...current,
          ...(update.heading !== undefined ? { pageTitle: update.heading } : {}),
          ...(update.subheading !== undefined ? { pageDescription: update.subheading } : {}),
        }));
      }
    }
  };
  const editPage = (key: keyof PageFields, value: string) => {
    setDirty(true);
    setPage((current) => ({ ...current, [key]: value }));
    if (slug === "home" && (key === "pageTitle" || key === "pageDescription")) {
      const heroField = key === "pageTitle" ? "heading" : "subheading";
      setSections((current) => current.map((section) => (section.type === "hero" ? { ...section, draft: { ...section.draft, [heroField]: value } } : section)));
    }
  };
  const persist = async (publish: boolean) => {
    setBusy(true); setError(""); setMessage("");
    try {
      if (publish) {
        await publishPage(slug, page, sections);
        invalidatePublishedPage(slug);
        await refreshPublishedPage(slug).catch(() => undefined);
        setIsPublished(true);
        setMessage("Page published. The public website now uses this content.");
      } else {
        await savePageDraft(slug, page, sections);
        setMessage("Draft saved. Public content is unchanged.");
      }
      if (publish) setSections((current) => current.map((section) => ({ ...section, isPublished: section.publish !== false })));
      setDirty(false);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Changes could not be saved."); }
    finally { setBusy(false); }
  };
  const move = (index: number, direction: number) => { const next = [...sections]; const target = index + direction; if (target < 0 || target >= next.length) return;[next[index], next[target]] = [next[target], next[index]]; setSections(next.map((section, order) => ({ ...section, draft: { ...section.draft, order } }))); setDirty(true); };
  const deleteSection = (id: string) => { if (!window.confirm("Delete this section? It will be removed when you save.")) return; setSections((items) => items.filter((section) => section.id !== id).map((section, order) => ({ ...section, draft: { ...section.draft, order } }))); setDirty(true); };
  if (!validSlug) return <section className="admin-panel"><h1>Page not found</h1><Link to="/admin/pages">Back to pages</Link></section>;
  if (loading) return <div className="admin-panel">Loading page…</div>;
  if (error && !sections.length) return <section className="admin-panel"><Notice message={error} error /><Link to="/admin/pages">Back to pages</Link></section>;
  return <>
    <header className="admin-heading admin-heading-row"><div><Link className="admin-back" to="/admin/pages">← Pages</Link><p className="eyebrow">Page editor</p><h1>{PAGE_LABELS[slug]}</h1><p>Edit sections, then save a draft or publish to the public site.</p></div><span className={`admin-status ${isPublished ? "published" : "draft"}`}>{isPublished ? "Published" : "Draft"}</span></header>
    <Notice message={message} /><Notice message={error} error />
    <section className="admin-panel admin-form-grid"><h2>Page details</h2>
      {slug === "home" && (
        <p className="admin-layout-note wide">
          On Homepage, Page heading and Page introduction automatically sync with the Hero Banner headline and subheading below. Click <strong>Publish page</strong> to push changes live.
        </p>
      )}
      {([["pageTitle", "Page heading"], ["pageDescription", "Page introduction"], ["metaTitle", "SEO title"], ["metaDescription", "SEO description"]] as const).map(([key, label]) => <label className={key.includes("Description") || key === "pageDescription" ? "admin-field wide" : "admin-field"} key={key}>{label}{key.includes("Description") || key === "pageDescription" ? <textarea rows={3} value={page[key] ?? ""} onChange={(event) => editPage(key, event.target.value)} /> : <input value={page[key] ?? ""} onChange={(event) => editPage(key, event.target.value)} />}</label>)}
    </section>
    <section className="admin-panel"><div className="admin-panel-head"><div><h2>Sections</h2><p>Change order with the arrows. Draft edits stay hidden until you publish.</p></div><label className="admin-field admin-add-section">Add section<select value="" onChange={(event) => { if (event.target.value) { setSections((items) => [...items, addSection(event.target.value as SectionType, items.length)]); setDirty(true); } }}><option value="">Choose type…</option>{SECTION_TYPES.map((type) => <option key={type} value={type}>{sectionLabels[type]}</option>)}</select></label></div>
      {slug === "contact" && (
        <p className="admin-layout-note">
          Public Contact Us layout order: 1. Enquire about storage (Customer Enquiry Form) → 2. Get in touch (Location Map, Address &amp; Get Directions).
        </p>
      )}
      {sections.length === 0 && <div className="admin-empty">No sections yet. Choose a section type above to add one.</div>}
      <div className="admin-section-list">{sections.map((section, index) => <article className="admin-section-card" key={section.id}>
        <div className="admin-section-top"><div><span className="eyebrow">{sectionLabels[section.type]}</span><span className={`admin-status ${section.isPublished ? "published" : "draft"}`}>{section.isPublished ? "Live" : "Draft"}</span><label className="admin-publish-toggle"><input type="checkbox" aria-label={`Publish ${sectionLabels[section.type]} section`} checked={section.publish ?? true} onChange={(event) => { setSections((current) => current.map((item) => item.id === section.id ? { ...item, publish: event.target.checked } : item)); setDirty(true); }} /> Publish section</label></div><div className="admin-icon-actions"><button type="button" aria-label="Move section up" onClick={() => move(index, -1)} disabled={index === 0}>↑</button><button type="button" aria-label="Move section down" onClick={() => move(index, 1)} disabled={index === sections.length - 1}>↓</button><button type="button" onClick={() => deleteSection(section.id)}>Delete</button></div></div>
        <div className="admin-form-grid">{[
          ["heading", "Heading"],
          ...(["hero", "textImage"].includes(section.type) ? [["subheading", section.type === "hero" ? "Subheading" : "Eyebrow label"]] : []),
          ["description", "Description"],
          ...(section.type === "textImage" ? [["imageUrl", "Image URL"], ["altText", "Image alt text"], ["imageSide", "Image position"]] : []),
          ...(section.type === "hero" ? [["primaryButtonText", "Primary button text"], ["primaryButtonUrl", "Primary button URL"], ["secondaryButtonText", "Secondary button text"], ["secondaryButtonUrl", "Secondary button URL"]] : []),
          ...(["callToAction", "textImage", "customContent"].includes(section.type) ? [["buttonText", "Button text"], ["buttonUrl", "Button URL"]] : []),
        ].map(([key, label]) => {
          const draftMap = section.draft as unknown as Record<string, string | undefined>;
          return <label className={`admin-field ${key === "description" ? "wide" : ""}`} key={key}>{label}{key === "description" ? <textarea rows={3} value={draftMap[key] ?? ""} onChange={(event) => editSection(section.id, { [key]: event.target.value })} /> : key === "imageSide" ? <select value={draftMap[key] ?? "right"} onChange={(event) => editSection(section.id, { [key]: event.target.value })}><option value="right">Right</option><option value="left">Left</option></select> : <input value={draftMap[key] ?? ""} onChange={(event) => editSection(section.id, { [key]: event.target.value })} />}</label>;
        })}
          {section.type === "hero" && (
            <HeroSlidesEditor
              slides={resolveHeroSlides(section.draft.items, section.draft.imageUrl, section.draft.altText, section.draft.imageStoragePath).map((slide) => ({
                title: slide.title ?? "",
                imageUrl: slide.imageUrl ?? "",
                ...(slide.imageStoragePath ? { imageStoragePath: slide.imageStoragePath } : {}),
                altText: slide.altText ?? "",
              }))}
              slug={slug}
              sectionId={section.id}
              busy={busy}
              onBusyChange={setBusy}
              onStatus={setMessage}
              onError={setError}
              onChange={(nextSlides) => {
                const first = nextSlides[0];
                editSection(section.id, {
                  items: nextSlides,
                  imageUrl: first?.imageUrl ?? "",
                  imageStoragePath: first?.imageStoragePath ?? "",
                  altText: first?.altText ?? "",
                });
              }}
            />
          )}
          {(ITEM_SECTION_TYPES as readonly string[]).includes(section.type) && (
            <SectionItemsEditor type={section.type} items={section.draft.items} onChange={(items) => editSection(section.id, { items })} />
          )}
          {section.type !== "hero" && (section.draft.imageUrl || section.draft.imageStoragePath) && (
            <div className="admin-image-actions">
              <ManagedImage className="admin-image-preview" path={section.draft.imageStoragePath} src={section.draft.imageUrl} alt={section.draft.altText ?? "Section preview"} />
              <button type="button" className="admin-text-button danger" onClick={() => editSection(section.id, { imageUrl: "", imageStoragePath: "" })}>Remove image</button>
            </div>
          )}
          {section.type === "textImage" && (
            <>
              <label className="admin-field wide">Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); setError(""); try { const uploaded = await uploadCmsImage(file, `website/pages/${slug}/${section.id}/${crypto.randomUUID()}`); editSection(section.id, { imageUrl: uploaded.imageUrl, imageStoragePath: uploaded.imageStoragePath }); setMessage("Image uploaded. Save the draft or publish the page to use it."); } catch (reason) { setError(reason instanceof Error ? reason.message : "Image upload failed."); } finally { setBusy(false); event.target.value = ""; } }} /></label>
              <WarehousePhotoPicker
                onSelect={(chosen) => {
                  editSection(section.id, chosen);
                  setMessage("Warehouse photograph selected. Save draft or publish page to apply.");
                }}
              />
            </>
          )}
        </div>
      </article>)}</div>
    </section>
    <div className="admin-sticky-actions"><span>{dirty ? "Unsaved changes" : "All changes saved"}</span><button className="btn btn--secondary" onClick={() => setPreview((value) => !value)}>{preview ? "Close preview" : "Preview draft"}</button><button className="btn btn--secondary" disabled={busy} onClick={() => void persist(false)}>{busy ? "Saving…" : "Save draft"}</button><button className="btn btn--primary" disabled={busy || !sections.length} onClick={() => void persist(true)}>{busy ? "Publishing…" : "Publish page"}</button>{isPublished && <button className="admin-text-button" disabled={busy} onClick={async () => { if (!window.confirm("Unpublish this page from the public website?")) return; try { setBusy(true); await unpublishPage(slug); invalidatePublishedPage(slug); setIsPublished(false); setMessage("Page unpublished."); } catch { setError("Page could not be unpublished."); } finally { setBusy(false); } }}>Unpublish</button>}</div>
    {preview && <section className="admin-panel admin-preview"><div className="admin-panel-head"><h2>Draft preview</h2></div><CmsPageView slug={slug} page={page} sections={sections.map((section) => ({ id: section.id, type: section.type, ...section.draft }))} preview /></section>}
  </>;
}

function GalleryManager() {
  const [items, setItems] = useState<AdminGalleryRecord[] | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All photographs");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const mergeWithBuiltIn = (cmsList: AdminGalleryRecord[]): AdminGalleryRecord[] => {
    const cmsIds = new Set(cmsList.map((item) => item.id));
    const builtInEntries: AdminGalleryRecord[] = companyWarehousePhotos
      .filter((photo) => !cmsIds.has(photo.id))
      .map((photo, offset) => ({
        id: photo.id,
        isBuiltIn: true,
        isPublished: true,
        published: photo,
        draft: {
          title: photo.title || photo.alt,
          description: photo.description || "",
          altText: photo.alt,
          category: photo.category || categories[0],
          imageUrl: photo.src,
          storagePath: "",
          order: cmsList.length + offset,
        },
      }));
    return [...cmsList, ...builtInEntries];
  };

  const refresh = useCallback(
    () =>
      listAdminGallery()
        .then((cmsList) => {
          const typedList = cmsList as AdminGalleryRecord[];
          setItems(mergeWithBuiltIn(typedList));
          if (import.meta.env.DEV && typeof syncRemoteImageToProjectFolder === "function") {
            for (const entry of typedList) {
              const draft = entry.draft;
              if (draft?.imageUrl && draft?.storagePath && !entry.id.startsWith("si-")) {
                void syncRemoteImageToProjectFolder(draft.imageUrl, draft.storagePath);
              }
            }
          }
        })
        .catch(() => setError("Gallery items could not be loaded.")),
    [],
  );

  useEffect(() => { void refresh(); }, [refresh]);

  const change = (id: string, field: keyof GalleryFields, value: string | number) =>
    setItems((list) => list?.map((item) => item.id === id ? { ...item, draft: { ...item.draft, [field]: value } } : item) ?? null);

  const save = async (item: AdminGalleryRecord, publish: boolean) => {
    setBusy(true); setError(""); setMessage("");
    try {
      if (item.isBuiltIn && !item.draft.storagePath) {
        await importBuiltInGalleryItem(
          {
            id: item.id,
            src: item.draft.imageUrl,
            title: item.draft.title,
            description: item.draft.description,
            alt: item.draft.altText,
            category: item.draft.category,
          },
          item.draft.order,
          publish,
        );
      } else if (publish) {
        await publishGalleryItem(item.id, item.draft, true);
      } else {
        await saveGalleryDraft(item.id, item.draft);
      }
      setMessage(publish ? "Image published." : "Gallery draft saved.");
      if (publish && typeof notifyPublishedGalleryUpdated === "function") notifyPublishedGalleryUpdated();
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gallery changes could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const allItems = items ?? [];
  const builtInPendingCount = allItems.filter((item) => item.isBuiltIn && !item.draft.storagePath).length;
  const categoryCounts = new Map<string, number>();
  allItems.forEach((item) => {
    const category = item.draft?.category;
    if (category) categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  });
  const visibleItems = allItems.filter((item) => selectedCategory === "All photographs" || item.draft?.category === selectedCategory);

  const syncAllRemainingToCms = async () => {
    const pending = allItems.filter((item) => item.isBuiltIn && !item.draft.storagePath);
    if (!pending.length) return;
    setBusy(true); setError(""); setMessage("");
    try {
      for (const item of pending) {
        await importBuiltInGalleryItem(
          {
            id: item.id,
            src: item.draft.imageUrl,
            title: item.draft.title,
            description: item.draft.description,
            alt: item.draft.altText,
            category: item.draft.category,
          },
          item.draft.order,
          true,
        );
      }
      setMessage(`Synced all ${pending.length} website photographs into Firebase CMS.`);
      if (typeof notifyPublishedGalleryUpdated === "function") notifyPublishedGalleryUpdated();
      await refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sync failed partway through. Refresh and try remaining items.");
    } finally {
      setBusy(false);
    }
  };

  return <><header className="admin-heading"><div><p className="eyebrow">Media</p><h1>Gallery</h1><p>Edit titles, descriptions, alt text, categories, or images for any uploaded or existing website photograph.</p></div></header>
    <Notice message={message} /><Notice message={error} error />
    <section className="admin-panel">
      <h2>Upload images</h2>
      <p className="admin-muted">JPEG, PNG, WebP, or GIF. Maximum 10 MB per image.</p>
      <div className="admin-upload-row">
        <label className="admin-field" htmlFor="gallery-category">
          Target category
          <select id="gallery-category" defaultValue={categories[0]}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
        </label>
        <label className="admin-field">
          Select image files
          <input aria-label="Upload images" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={async (event) => { const files = Array.from(event.target.files ?? []); if (!files.length) return; setBusy(true); setError(""); setMessage(""); try { const savedFiles = await createGalleryItems(files, (document.getElementById("gallery-category") as HTMLSelectElement).value); const savedNote = Array.isArray(savedFiles) && savedFiles.length ? ` (saved locally as ${savedFiles.join(", ")})` : ""; setMessage(`${files.length} image${files.length === 1 ? "" : "s"} uploaded as drafts${savedNote}.`); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Upload failed."); } finally { setBusy(false); event.target.value = ""; } }} />
        </label>
      </div>
      <p className="admin-upload-note">{busy ? "Working…" : "Uploaded images are saved as private drafts until you publish them."}</p>
    </section>
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2>Browse by category</h2>
          <p className="admin-muted">All 8 categories carry at least 3 active website photographs.</p>
        </div>
        {builtInPendingCount > 0 && (
          <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={() => void syncAllRemainingToCms()}>
            Sync {builtInPendingCount} website photos to CMS
          </button>
        )}
      </div>
      <div className="admin-gallery-filters" role="group" aria-label="Filter admin gallery by category">
        <button type="button" aria-pressed={selectedCategory === "All photographs"} onClick={() => setSelectedCategory("All photographs")}>
          All photographs <span>{allItems.length}</span>
        </button>
        {categories.map((category) => (
          <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>
            {category} <span>{categoryCounts.get(category) ?? 0}</span>
          </button>
        ))}
      </div>
    </section>
    {!items ? <section className="admin-panel">Loading gallery…</section> : (
      <div className="admin-gallery-list">
        {visibleItems.map((item) => {
          const fullIndex = items.findIndex((entry) => entry.id === item.id);
          return <article className="admin-panel admin-gallery-card" key={item.id}>
            <ManagedImage path={item.draft.storagePath || undefined} src={item.draft.imageUrl} alt={item.draft.altText || "Draft image preview"} />
            <div className="admin-gallery-fields">
              <div className="admin-section-top"><span className={`admin-status ${item.isPublished ? "published" : "draft"}`}>{item.isPublished ? "Published" : "Draft"}</span><div className="admin-icon-actions"><button aria-label="Move image up" disabled={fullIndex <= 0} onClick={() => { const next = [...items];[next[fullIndex - 1], next[fullIndex]] = [next[fullIndex], next[fullIndex - 1]]; setItems(next.map((entry, order) => ({ ...entry, draft: { ...entry.draft, order } }))); }}>↑</button><button aria-label="Move image down" disabled={fullIndex < 0 || fullIndex === items.length - 1} onClick={() => { const next = [...items];[next[fullIndex + 1], next[fullIndex]] = [next[fullIndex], next[fullIndex + 1]]; setItems(next.map((entry, order) => ({ ...entry, draft: { ...entry.draft, order } }))); }}>↓</button></div></div>
              <div className="admin-gallery-form-grid">
                <label className="admin-field">Title<input value={item.draft.title} onChange={(event) => change(item.id, "title", event.target.value)} /></label>
                <label className="admin-field">Category<select value={item.draft.category} onChange={(event) => change(item.id, "category", event.target.value)}>{!categories.includes(item.draft.category) && <option>{item.draft.category}</option>}{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label className="admin-field wide">Description<textarea rows={2} value={item.draft.description} onChange={(event) => change(item.id, "description", event.target.value)} /></label>
                <label className="admin-field">Alt text<input value={item.draft.altText} onChange={(event) => change(item.id, "altText", event.target.value)} /></label>
                <label className="admin-field">Replace image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); try { const uploaded = await uploadCmsImage(file, `website/gallery/${item.id}/${crypto.randomUUID()}`); setItems((list) => list?.map((entry) => entry.id === item.id ? { ...entry, isBuiltIn: false, draft: { ...entry.draft, imageUrl: uploaded.imageUrl, storagePath: uploaded.imageStoragePath } } : entry) ?? null); setMessage("Replacement uploaded as a draft (saved to project warehouse folder). Publish to make it public."); } catch (reason) { setError(reason instanceof Error ? reason.message : "Replacement failed."); } finally { setBusy(false); event.target.value = ""; } }} /></label>
              </div>
              <div className="admin-action-row">
                <button className="btn btn--secondary" disabled={busy} onClick={() => void save(item, false)}>Save draft</button>
                <button className="btn btn--primary" disabled={busy || !item.draft.altText.trim()} onClick={() => void save(item, true)}>{item.isPublished ? "Publish changes" : "Publish"}</button>
                <div className="admin-action-secondary">
                  {item.isPublished && <button className="admin-text-button" disabled={busy} onClick={async () => { if (!window.confirm("Unpublish this image?")) return; setBusy(true); try { if (item.isBuiltIn && !item.draft.storagePath) { await importBuiltInGalleryItem({ id: item.id, src: item.draft.imageUrl, title: item.draft.title, description: item.draft.description, alt: item.draft.altText, category: item.draft.category }, item.draft.order, false); } else { await publishGalleryItem(item.id, item.draft, false); } await refresh(); setMessage(builtInPendingCount > 12 ? "Image saved as draft in CMS. Click 'Sync website photos to CMS' above to hide built-in defaults." : "Image unpublished."); } catch (reason) { setError(reason instanceof Error ? reason.message : "Image could not be unpublished."); } finally { setBusy(false); } }}>Unpublish</button>}
                  <button className="admin-text-button danger" disabled={busy} onClick={async () => { if (!window.confirm("Delete this gallery image and its Storage file?")) return; setBusy(true); try { if (item.isBuiltIn && !item.draft.storagePath) { setItems((list) => list?.filter((entry) => entry.id !== item.id) ?? null); setMessage("Removed from current view. Sync all remaining photos to CMS to permanently remove built-in items."); } else { await deleteGalleryItem(item.id); setMessage("Gallery image deleted."); await refresh(); } } catch (reason) { setError(reason instanceof Error ? reason.message : "Image could not be deleted."); } finally { setBusy(false); } }}>Delete</button>
                </div>
              </div>
            </div>
          </article>;
        })}
        {!visibleItems.length && (
          <section className="admin-empty">No images in this category yet. Upload photographs above.</section>
        )}
      </div>
    )}
  </>;
}

function EnquiryManager() {
  const [items, setItems] = useState<AdminEnquiryRecord[] | null>(null); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const [exporting, setExporting] = useState(false);
  const refresh = () => listEnquiries().then((list) => setItems(list as AdminEnquiryRecord[])).catch(() => setError("Enquiries could not be loaded."));
  const exportAsXls = async () => {
    setExporting(true); setError(""); setMessage("");
    try {
      const enquiries = await listAllEnquiriesForExport() as AdminEnquiryRecord[];
      if (!enquiries.length) { setMessage("No enquiries to export."); return; }
      const rows = [["Enquiry ID", "Name", "Company", "Phone", "Email", "Goods type", "Storage duration", "Required space", "Message", "Status", "Email status", "Email sent to", "Email error"], ...enquiries.map((item) => [item.id, item.name, item.companyName, item.phone, item.email, item.goodsType, item.storageDuration, item.requiredSpace, item.message, item.status, item.emailStatus, item.emailSentTo, item.emailError])];
      const xmlRows = rows.map((row) => `<Row>${row.map((cell) => `<Cell><Data ss:Type="String">${String(cell ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</Data></Cell>`).join("")}</Row>`).join("");
      const workbook = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Enquiries"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
      const url = URL.createObjectURL(new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = `sunil-international-enquiries-${new Date().toISOString().slice(0, 10)}.xls`; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`Exported ${enquiries.length} enquiries.`);
    } catch { setError("Enquiries could not be exported."); }
    finally { setExporting(false); }
  };
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    listEnquiries()
      .then((initial) => { if (active) setItems(initial as AdminEnquiryRecord[]); })
      .catch(() => { if (active) setError("Enquiries could not be loaded."); });
    if (firebaseConfigured && typeof subscribeEnquiries === "function") {
      try {
        unsubscribe = subscribeEnquiries(
          (live) => { if (active) { setItems(live as AdminEnquiryRecord[]); setError(""); } },
          () => { /* Keep initial list if real-time listener fails. */ },
        );
      } catch {
        /* Real-time listener unavailable in this environment. */
      }
    }
    return () => { active = false; unsubscribe?.(); };
  }, []);
  return <><header className="admin-heading admin-heading-row"><div><p className="eyebrow">Incoming requests</p><h1>Enquiries</h1><p>Customer submissions are visible only to verified administrators.</p></div><button className="btn btn--primary" type="button" onClick={exportAsXls} disabled={exporting}>Export as XLS</button></header><Notice message={message} /><Notice message={error} error />
    {!items ? <section className="admin-panel">Loading enquiries…</section> : !items.length ? <section className="admin-empty">No enquiries yet.</section> : <div className="admin-enquiry-list">{items.map((item) => <article className="admin-panel" key={item.id}><div className="admin-panel-head"><div><h2>{item.name}</h2><p>{item.companyName || "No company supplied"}</p></div><select aria-label={`Status for ${item.name}`} value={item.status} onChange={async (event) => { try { await updateEnquiryStatus(item.id, event.target.value); setMessage("Enquiry status updated."); await refresh(); } catch { setError("Status could not be updated."); } }}><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select></div>
      <dl className="admin-enquiry-details"><div><dt>Phone</dt><dd><a href={`tel:${item.phone}`}>{item.phone || "—"}</a></dd></div><div><dt>Email</dt><dd><a href={`mailto:${item.email}`}>{item.email}</a></dd></div><div><dt>Goods</dt><dd>{item.goodsType || "—"}</dd></div><div><dt>Duration</dt><dd>{item.storageDuration || "—"}</dd></div><div><dt>Space</dt><dd>{item.requiredSpace || "—"}</dd></div><div><dt>Email alert</dt><dd>{item.emailStatus === "sent" ? `Sent to ${item.emailSentTo || "recipient"}` : item.emailStatus === "failed" ? `Failed: ${item.emailError || "SMTP error"}` : import.meta.env.VITE_ENQUIRY_ENDPOINT?.trim() ? "Dispatched via mail API" : "Pending backend trigger"}</dd></div><div className="wide"><dt>Message</dt><dd>{item.message || "—"}</dd></div></dl><button className="admin-text-button danger" onClick={async () => { if (!window.confirm("Delete this enquiry?")) return; try { await deleteEnquiry(item.id); setMessage("Enquiry deleted."); await refresh(); } catch { setError("Enquiry could not be deleted."); } }}>Delete enquiry</button>
    </article>)}</div>}
  </>;
}

function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings>(siteDefaults as SiteSettings); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { getAdminSettings().then((result) => { setSettings(result.draft); setLoading(false); }).catch(() => { setError("Settings could not be loaded."); setLoading(false); }); }, []);
  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const save = async (publish: boolean) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const cleanedSocialLinks = Object.fromEntries(
        (["facebook", "instagram", "linkedin", "other"] as const)
          .map((key) => [key, (settings.socialLinks?.[key] ?? "").trim()])
          .filter(([, val]) => Boolean(val)),
      );
      if (settings.navCtaUrl && !settings.navCtaUrl.startsWith("/") && !/^https:\/\/\S+$/.test(settings.navCtaUrl.trim())) {
        throw new Error("Navbar button link must start with / or https://.");
      }
      if (!/^https:\/\/\S+$/.test((settings.mapUrl ?? "").trim())) {
        throw new Error("Google Maps URL must start with https://.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((settings.email ?? "").trim())) {
        throw new Error("Enter a valid business email address.");
      }
      const normalized: SiteSettings = {
        ...settings,
        email: settings.email.trim(),
        mapUrl: settings.mapUrl.trim(),
        navCtaUrl: (settings.navCtaUrl ?? "").trim(),
        socialLinks: cleanedSocialLinks,
      };
      if (publish) {
        await publishSettings(normalized);
        if (typeof invalidateSiteSettings === "function") invalidateSiteSettings();
        await refreshSiteSettings();
        setMessage("Settings published across the website.");
      } else {
        await saveSettingsDraft(normalized);
        setMessage("Settings draft saved. Public settings are unchanged.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Settings could not be saved.");
    } finally {
      setBusy(false);
    }
  };
  const brandFields: [keyof SiteSettings, string][] = [
    ["companyName", "Company name"],
    ["navWordmark", "Navbar wordmark"],
    ["navCtaText", "Navbar button label"],
    ["navCtaUrl", "Navbar button link"],
    ["actionBarText", "Mobile quick-action label"],
    ["companyDescription", "Company description"],
  ];
  const contactFields: [keyof SiteSettings, string][] = [
    ["phone", "Primary phone"],
    ["secondaryPhone", "Secondary phone"],
    ["email", "Business email"],
    ["managingDirector", "Managing Director"],
    ["websiteUrl", "Website display URL"],
    ["mapUrl", "Google Maps URL"],
    ["address", "Street address"],
    ["locationsText", "Locations bar text"],
  ];
  const footerFields: [keyof SiteSettings, string][] = [
    ["footerTagline", "Footer tagline"],
    ["copyrightText", "Copyright entity name"],
    ["footerText", "Footer description"],
  ];
  if (loading) return <section className="admin-panel">Loading settings…</section>;
  return <><header className="admin-heading"><div><p className="eyebrow">Public website</p><h1>Header, Footer &amp; Site Settings</h1><p>Edit your brand logo, header bar, contact info, map address, footer text, and social links across the entire site.</p></div></header><Notice message={message} /><Notice message={error} error />
    <section className="admin-panel admin-form-grid">
      <h2>Logo &amp; Header</h2>
      <div className="admin-logo-row">
        <ManagedImage className="admin-logo-preview" path={settings.logoStoragePath || undefined} src={settings.logoUrl || "/images/sunillogo.png"} alt="Current site logo" />
        <div className="admin-logo-controls">
          <label className="admin-field">Upload site logo (JPEG, PNG, WebP, or GIF)
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setBusy(true); setError(""); setMessage("");
              try {
                const uploaded = await uploadSiteLogo(file);
                setSettings((current) => ({ ...current, ...uploaded }));
                setMessage("Logo uploaded to draft. Click Publish settings to update the live header and footer.");
              } catch (reason) {
                setError(reason instanceof Error ? reason.message : "Logo upload failed.");
              } finally {
                setBusy(false); event.target.value = "";
              }
            }} />
          </label>
          {(settings.logoStoragePath || settings.logoUrl !== "/images/sunillogo.png") && (
            <button type="button" className="admin-text-button" onClick={() => setSettings((current) => ({ ...current, logoUrl: "/images/sunillogo.png", logoStoragePath: "" }))}>Reset to default logo</button>
          )}
        </div>
      </div>
      {brandFields.map(([key, label]) => <label className={`admin-field ${key === "companyDescription" ? "wide" : ""}`} key={key}>{label}{key === "companyDescription" ? <textarea rows={3} value={String(settings[key] ?? "")} onChange={(event) => set(key, event.target.value)} /> : <input type="text" value={String(settings[key] ?? "")} onChange={(event) => set(key, event.target.value)} />}</label>)}
    </section>

    <section className="admin-panel admin-form-grid">
      <h2>Contact, Address &amp; Map</h2>
      {contactFields.map(([key, label]) => <label className={`admin-field ${["address", "locationsText"].includes(key) ? "wide" : ""}`} key={key}>{label}<input type={key === "email" ? "email" : "text"} value={String(settings[key] ?? "")} onChange={(event) => set(key, event.target.value)} /></label>)}
    </section>

    <section className="admin-panel admin-form-grid">
      <h2>Footer &amp; Social Links</h2>
      {footerFields.map(([key, label]) => <label className={`admin-field ${key === "footerText" ? "wide" : ""}`} key={key}>{label}{key === "footerText" ? <textarea rows={3} value={String(settings[key] ?? "")} onChange={(event) => set(key, event.target.value)} /> : <input type="text" value={String(settings[key] ?? "")} onChange={(event) => set(key, event.target.value)} />}</label>)}
      <h2 className="wide">Social links</h2>{["facebook", "instagram", "linkedin", "other"].map((key) => <label className="admin-field" key={key}>{key[0].toUpperCase() + key.slice(1)} URL<input value={settings.socialLinks?.[key] ?? ""} onChange={(event) => set("socialLinks", { ...settings.socialLinks, [key]: event.target.value })} /></label>)}
    </section>
    <div className="admin-sticky-actions"><span>Saving a draft does not change the public website.</span><button className="btn btn--secondary" disabled={busy} onClick={() => void save(false)}>Save draft</button><button className="btn btn--primary" disabled={busy} onClick={() => void save(true)}>{busy ? "Publishing…" : "Publish settings"}</button></div>
  </>;
}

function AdminNotFound() { return <section className="admin-panel"><h1>Dashboard page not found</h1><Link to="/admin">Return to dashboard</Link></section>; }

export default function AdminRoutes() {
  return <AdminAuthProvider><Routes>
    <Route path="login" element={<AdminLogin />} />
    <Route path="*" element={<RequireAdmin />}>
      <Route index element={<AdminDashboard />} />
      <Route path="pages" element={<AdminPageList />} />
      <Route path="pages/:slug" element={<PageEditor />} />
      <Route path="gallery" element={<GalleryManager />} />
      <Route path="enquiries" element={<EnquiryManager />} />
      <Route path="settings" element={<SettingsManager />} />
      <Route path="*" element={<AdminNotFound />} />
    </Route>
  </Routes></AdminAuthProvider>;
}
