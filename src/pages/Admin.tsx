import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { getIdTokenResult, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, firebaseConfigured } from "@/lib/firebase";
import { AdminAuthProvider, useAdminAuth } from "@/auth/AdminAuth";
import CmsPageView from "@/components/CmsPageView";
import {
  PAGE_LABELS, PAGE_SLUGS, SECTION_TYPES, deleteEnquiry, deleteGalleryItem,
  getAdminPage, getAdminPageStatuses, getAdminSectionCounts, getAdminSettings, listAdminGallery,
  listEnquiries, publishGalleryItem, publishPage, publishSettings,
  saveGalleryDraft, savePageDraft, saveSettingsDraft, unpublishPage,
  updateEnquiryStatus, uploadCmsImage, createGalleryItems,
  type CmsSection, type GalleryFields, type PageFields, type SiteSettings, type SectionData, type SectionType,
} from "@/lib/cms";
import siteDefaults from "@/lib/siteSettingsDefaults.json";
import { refreshSiteSettings } from "@/hooks/useCms";

const initialAdminEmail = "sales@sunil-international.com";
const categories = ["Warehouse Exterior & Premises", "Covered Warehouse Facilities", "Open Yard Storage", "Forklift & Material Handling", "Container De-stuffing Operations", "Cargo Loading & Unloading", "Bulk Cargo Handling", "Warehouse Team & Operations"];

function Notice({ message, error = false }: { message: string; error?: boolean }) {
  return message ? <p className={`admin-notice${error ? " is-error" : " is-success"}`} role={error ? "alert" : "status"}>{message}</p> : null;
}

function AdminLogin() {
  const { user, isAdmin } = useAdminAuth();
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
      if (!credential.user.emailVerified || token.claims.admin !== true) {
        await signOut(auth);
        throw new Error("This account has not been provisioned as an administrator.");
      }
      navigate("/admin", { replace: true });
    } catch (reason) {
      setError(true); setMessage(reason instanceof Error && reason.message.includes("provisioned") ? reason.message : "Sign-in failed. Check your credentials and try again.");
    } finally { setBusy(false); }
  };
  return <main className="admin-login"><section className="admin-login-card">
    <Link to="/" className="admin-brand"><img src="/images/sunillogo.png" alt="" />SUNIL INTERNATIONAL</Link>
    <p className="eyebrow">Administrator access</p><h1>Sign in</h1>
    <p className="admin-muted">Use the provisioned administrator account.</p>
    {!firebaseConfigured && <Notice message="Firebase is not configured. Add the Firebase Web app values to .env, then restart the app." error />}
    {user && !isAdmin && <Notice message="This signed-in account does not have the verified administrator claim." error />}
    <form className="admin-form" onSubmit={submit}>
      <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      <button className="btn btn--primary" disabled={busy || !firebaseConfigured}>{busy ? "Signing in…" : "Sign in"}</button>
    </form><Notice message={message} error={error} />
    <Link className="admin-back" to="/">Return to website</Link>
  </section></main>;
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
  return <div className="admin-shell">
    <aside className="admin-sidebar"><Link to="/admin" className="admin-brand"><img src="/images/sunillogo.png" alt="" /><span>Sunil International<small>Website CMS</small></span></Link>
      <nav aria-label="Admin navigation">
        {[["/admin", "Overview"], ["/admin/pages", "Website pages"], ["/admin/gallery", "Gallery"], ["/admin/enquiries", "Enquiries"], ["/admin/settings", "Settings"]].map(([to, label]) => <NavLink key={to} to={to} end={to === "/admin"}>{label}</NavLink>)}
      </nav>
      <div className="admin-sidebar-foot"><span title={user?.email ?? "Administrator"}>{user?.email}</span><button className="admin-text-button" onClick={() => auth && signOut(auth)}>Sign out</button><Link to="/">View website ↗</Link></div>
    </aside>
    <main className="admin-main"><Outlet /></main>
  </div>;
}

function AdminDashboard() {
  const [data, setData] = useState<any>(null); const [error, setError] = useState("");
  useEffect(() => { let active = true; Promise.all([getAdminPageStatuses(), getAdminSectionCounts(), listAdminGallery(), listEnquiries()]).then(([pages, sections, gallery, enquiries]) => {
    if (active) setData({ pages, sections, gallery, enquiries });
  }).catch(() => { if (active) setError("Dashboard summary could not be loaded."); }); return () => { active = false; }; }, []);
  const pending = data?.enquiries.filter((item: any) => item.status === "pending").length ?? 0;
  return <>
    <header className="admin-heading"><div><p className="eyebrow">Workspace</p><h1>Dashboard</h1><p>Manage the published website content and incoming enquiries.</p></div></header>
    <Notice message={error} error />
    {!data ? <div className="admin-panel" aria-live="polite">Loading dashboard…</div> : <>
      <div className="admin-stats">
        <article><span>Website pages</span><strong>{data.pages.length}</strong></article>
        <article><span>Published sections</span><strong>{data.sections.published}</strong></article>
        <article><span>Draft sections</span><strong>{data.sections.drafts}</strong></article>
        <article><span>Gallery images</span><strong>{data.gallery.length}</strong></article>
        <article><span>New enquiries</span><strong>{pending}</strong></article>
      </div>
      <section className="admin-panel"><div className="admin-panel-head"><h2>Quick actions</h2></div><div className="admin-quick-links">
        <Link to="/admin/pages/home">Edit Homepage <span>→</span></Link><Link to="/admin/gallery">Manage Gallery <span>→</span></Link><Link to="/admin/pages">Manage website pages <span>→</span></Link><Link to="/admin/settings">Update contact information <span>→</span></Link><Link to="/admin/enquiries">View enquiries <span>→</span></Link>
      </div></section>
      <section className="admin-panel"><div className="admin-panel-head"><h2>Recently updated pages</h2><Link to="/admin/pages">View all</Link></div><div className="admin-page-list">{[...data.pages].sort((a: any, b: any) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0)).slice(0, 4).map((page: any) => <Link key={page.slug} to={`/admin/pages/${page.slug}`}><span>{page.pageTitle}<small>{page.updatedAt?.toDate?.().toLocaleString() ?? "Not updated yet"}</small></span><span className={`admin-status ${page.isPublished ? "published" : "draft"}`}>{page.isPublished ? "Published" : "Draft"}</span></Link>)}</div></section>
    </>}
  </>;
}

function AdminPageList() {
  const [pages, setPages] = useState<any[] | null>(null); const [error, setError] = useState("");
  useEffect(() => { getAdminPageStatuses().then(setPages).catch(() => setError("Pages could not be loaded.")); }, []);
  return <><header className="admin-heading"><div><p className="eyebrow">Content</p><h1>Website pages</h1><p>Edit the structured content used by the public website.</p></div></header><Notice message={error} error />
    {!pages ? <div className="admin-panel">Loading pages…</div> : <div className="admin-panel admin-page-list">{pages.map((page) => <Link key={page.slug} to={`/admin/pages/${page.slug}`}><span><strong>{PAGE_LABELS[page.slug]}</strong><small>{page.pageTitle}</small></span><span className={`admin-status ${page.isPublished ? "published" : "draft"}`}>{page.isPublished ? "Published" : "Draft"}</span><span className="admin-row-action">Edit →</span></Link>)}</div>}
  </>;
}

const sectionLabels: Record<string, string> = { hero: "Hero Banner", textImage: "Text and Image", imageGallery: "Image Gallery", featureCards: "Feature Cards", statistics: "Statistics", visionMission: "Vision and Mission", whyChooseUs: "Why Choose Us", callToAction: "Call to Action", contactInformation: "Contact Information", customContent: "Custom Content" };
const addSection = (type: SectionType, order: number): CmsSection => ({ id: crypto.randomUUID(), type, isPublished: false, publish: true, draft: { order, heading: sectionLabels[type], description: "", items: [] } });
const itemsText = (items: SectionData["items"] = []) => items.map((item) => `${item.title}${item.description ? ` | ${item.description}` : ""}`).join("\n");
const textItems = (text: string) => text.split("\n").filter(Boolean).map((line) => { const [title, ...detail] = line.split("|"); return { title: title.trim(), description: detail.join("|").trim() }; });

function PageEditor() {
  const { slug = "" } = useParams();
  const validSlug = PAGE_SLUGS.includes(slug as any);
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
  const editSection = (id: string, update: Partial<SectionData>) => { setDirty(true); setSections((current) => current.map((section) => section.id === id ? { ...section, draft: { ...section.draft, ...update } } : section)); };
  const editPage = (key: keyof PageFields, value: string) => { setDirty(true); setPage((current) => ({ ...current, [key]: value })); };
  const persist = async (publish: boolean) => {
    setBusy(true); setError(""); setMessage("");
    try { if (publish) { await publishPage(slug, page, sections); setIsPublished(true); setMessage("Page published. The public page now uses this content."); }
      else { await savePageDraft(slug, page, sections); setMessage("Draft saved. Public content is unchanged."); }
      if (publish) setSections((current) => current.map((section) => ({ ...section, isPublished: section.publish !== false })));
      setDirty(false);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Changes could not be saved."); }
    finally { setBusy(false); }
  };
  const move = (index: number, direction: number) => { const next = [...sections]; const target = index + direction; if (target < 0 || target >= next.length) return; [next[index], next[target]] = [next[target], next[index]]; setSections(next.map((section, order) => ({ ...section, draft: { ...section.draft, order } }))); setDirty(true); };
  const deleteSection = (id: string) => { if (!window.confirm("Delete this section? It will be removed when you save.")) return; setSections((items) => items.filter((section) => section.id !== id).map((section, order) => ({ ...section, draft: { ...section.draft, order } }))); setDirty(true); };
  if (!validSlug) return <section className="admin-panel"><h1>Page not found</h1><Link to="/admin/pages">Back to pages</Link></section>;
  if (loading) return <div className="admin-panel">Loading page…</div>;
  if (error && !sections.length) return <section className="admin-panel"><Notice message={error} error /><Link to="/admin/pages">Back to pages</Link></section>;
  return <>
    <header className="admin-heading admin-heading-row"><div><Link className="admin-back" to="/admin/pages">← Pages</Link><p className="eyebrow">Page editor</p><h1>{PAGE_LABELS[slug]}</h1><p>Edit sections, then save a draft or publish to the public site.</p></div><span className={`admin-status ${isPublished ? "published" : "draft"}`}>{isPublished ? "Published" : "Draft"}</span></header>
    <Notice message={message} /><Notice message={error} error />
    <section className="admin-panel admin-form-grid"><h2>Page details</h2>
      {([["pageTitle", "Page heading"], ["pageDescription", "Page introduction"], ["metaTitle", "SEO title"], ["metaDescription", "SEO description"]] as const).map(([key, label]) => <label className={key.includes("Description") || key === "pageDescription" ? "admin-field wide" : "admin-field"} key={key}>{label}{key.includes("Description") || key === "pageDescription" ? <textarea rows={3} value={(page as any)[key] ?? ""} onChange={(event) => editPage(key, event.target.value)} /> : <input value={(page as any)[key] ?? ""} onChange={(event) => editPage(key, event.target.value)} />}</label>)}
    </section>
    <section className="admin-panel"><div className="admin-panel-head"><div><h2>Sections</h2><p>Change order with the arrows. Draft edits stay hidden until you publish.</p></div><label className="admin-field admin-add-section">Add section<select value="" onChange={(event) => { if (event.target.value) { setSections((items) => [...items, addSection(event.target.value as SectionType, items.length)]); setDirty(true); } }}><option value="">Choose type…</option>{SECTION_TYPES.map((type) => <option key={type} value={type}>{sectionLabels[type]}</option>)}</select></label></div>
      {sections.length === 0 && <div className="admin-empty">No sections yet. Choose a section type above to add one.</div>}
      <div className="admin-section-list">{sections.map((section, index) => <article className="admin-section-card" key={section.id}>
        <div className="admin-section-top"><div><span className="eyebrow">{sectionLabels[section.type]}</span><span className={`admin-status ${section.isPublished ? "published" : "draft"}`}>{section.isPublished ? "Live" : "Draft"}</span><label><input type="checkbox" aria-label={`Publish ${sectionLabels[section.type]} section`} checked={section.publish ?? true} onChange={(event) => { setSections((current) => current.map((item) => item.id === section.id ? { ...item, publish: event.target.checked } : item)); setDirty(true); }} /> Publish section</label></div><div className="admin-icon-actions"><button type="button" aria-label="Move section up" onClick={() => move(index, -1)} disabled={index === 0}>↑</button><button type="button" aria-label="Move section down" onClick={() => move(index, 1)} disabled={index === sections.length - 1}>↓</button><button type="button" onClick={() => deleteSection(section.id)}>Delete</button></div></div>
        <div className="admin-form-grid">{[
          ["heading", "Heading"], ...(section.type === "hero" ? [["subheading", "Subheading"]] : []), ["description", "Description"],
          ...(["hero", "textImage"].includes(section.type) ? [["imageUrl", "Image URL"], ["altText", "Image alt text"]] : []),
          ...(section.type === "textImage" ? [["imageSide", "Image position"]] : []),
          ...(section.type === "hero" ? [["primaryButtonText", "Primary button text"], ["primaryButtonUrl", "Primary button URL"], ["secondaryButtonText", "Secondary button text"], ["secondaryButtonUrl", "Secondary button URL"]] : []),
          ...(section.type === "callToAction" || section.type === "textImage" ? [["buttonText", "Button text"], ["buttonUrl", "Button URL"]] : []),
        ].map(([key, label]) => <label className={`admin-field ${key === "description" ? "wide" : ""}`} key={key}>{label}{key === "description" ? <textarea rows={3} value={(section.draft as any)[key] ?? ""} onChange={(event) => editSection(section.id, { [key]: event.target.value })} /> : key === "imageSide" ? <select value={(section.draft as any)[key] ?? "right"} onChange={(event) => editSection(section.id, { [key]: event.target.value })}><option value="right">Right</option><option value="left">Left</option></select> : <input value={(section.draft as any)[key] ?? ""} onChange={(event) => editSection(section.id, { [key]: event.target.value })} />}</label>)}
          {["featureCards", "statistics", "visionMission", "whyChooseUs", "contactInformation"].includes(section.type) && <label className="admin-field wide">Items (one per line: title | description)<textarea rows={5} value={itemsText(section.draft.items)} onChange={(event) => editSection(section.id, { items: textItems(event.target.value) })} /></label>}
          {section.draft.imageUrl && <img className="admin-image-preview" src={section.draft.imageUrl} alt={section.draft.altText ?? "Section preview"} />}
          {(["hero", "textImage"].includes(section.type)) && <label className="admin-field wide">Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); setError(""); try { const uploaded = await uploadCmsImage(file, `website/pages/${slug}/${section.id}/${crypto.randomUUID()}`); editSection(section.id, uploaded); setMessage("Image uploaded. Save the draft or publish the page to use it."); } catch (reason) { setError(reason instanceof Error ? reason.message : "Image upload failed."); } finally { setBusy(false); event.target.value = ""; } }} /></label>}
        </div>
      </article>)}</div>
    </section>
    <div className="admin-sticky-actions"><span>{dirty ? "Unsaved changes" : "All changes saved"}</span><button className="btn btn--secondary" onClick={() => setPreview((value) => !value)}>{preview ? "Close preview" : "Preview draft"}</button><button className="btn btn--secondary" disabled={busy} onClick={() => void persist(false)}>{busy ? "Saving…" : "Save draft"}</button><button className="btn btn--primary" disabled={busy || !sections.length} onClick={() => void persist(true)}>{busy ? "Publishing…" : "Publish page"}</button>{isPublished && <button className="admin-text-button" disabled={busy} onClick={async () => { if (!window.confirm("Unpublish this page from the public website?")) return; try { setBusy(true); await unpublishPage(slug); setIsPublished(false); setMessage("Page unpublished."); } catch { setError("Page could not be unpublished."); } finally { setBusy(false); } }}>Unpublish</button>}</div>
    {preview && <section className="admin-panel admin-preview"><div className="admin-panel-head"><h2>Draft preview</h2></div><CmsPageView slug={slug} page={page} sections={sections.map((section) => ({ id: section.id, type: section.type, ...section.draft }))} preview /></section>}
  </>;
}

function GalleryManager() {
  const [items, setItems] = useState<any[] | null>(null); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  const refresh = () => listAdminGallery().then(setItems).catch(() => setError("Gallery items could not be loaded."));
  useEffect(() => { void refresh(); }, []);
  const change = (id: string, field: keyof GalleryFields, value: string | number) => setItems((list) => list?.map((item) => item.id === id ? { ...item, draft: { ...item.draft, [field]: value } } : item) ?? null);
  const save = async (item: any, publish: boolean) => { setBusy(true); setError(""); setMessage(""); try { if (publish) await publishGalleryItem(item.id, item.draft, true); else await saveGalleryDraft(item.id, item.draft); setMessage(publish ? "Image published." : "Gallery draft saved."); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Gallery changes could not be saved."); } finally { setBusy(false); } };
  return <><header className="admin-heading"><div><p className="eyebrow">Media</p><h1>Gallery</h1><p>Upload, edit, order, publish, or remove warehouse photographs.</p></div></header>
    <Notice message={message} /><Notice message={error} error />
    <section className="admin-panel"><h2>Upload images</h2><p className="admin-muted">JPEG, PNG, WebP, or GIF. Maximum 10 MB per image.</p><div className="admin-upload-row"><select id="gallery-category" defaultValue={categories[0]}>{categories.map((category) => <option key={category}>{category}</option>)}</select><input aria-label="Upload images" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={async (event) => { const files = Array.from(event.target.files ?? []); if (!files.length) return; setBusy(true); setError(""); setMessage(""); try { await createGalleryItems(files, (document.getElementById("gallery-category") as HTMLSelectElement).value); setMessage(`${files.length} image${files.length === 1 ? "" : "s"} uploaded as drafts.`); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Upload failed."); } finally { setBusy(false); event.target.value = ""; } }} /><span>{busy ? "Working…" : "Images are private until published."}</span></div></section>
    {!items ? <section className="admin-panel">Loading gallery…</section> : items.length === 0 ? <section className="admin-empty">No images yet. Upload photographs to start the gallery.</section> : <div className="admin-gallery-list">{items.map((item, index) => <article className="admin-panel admin-gallery-card" key={item.id}>
      <img src={item.draft.imageUrl} alt={item.draft.altText || "Draft image preview"} />
      <div className="admin-gallery-fields"><div className="admin-section-top"><span className={`admin-status ${item.isPublished ? "published" : "draft"}`}>{item.isPublished ? "Published" : "Draft"}</span><div className="admin-icon-actions"><button aria-label="Move image up" disabled={index === 0} onClick={() => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; setItems(next.map((entry, order) => ({ ...entry, draft: { ...entry.draft, order } }))); }}>↑</button><button aria-label="Move image down" disabled={index === items.length - 1} onClick={() => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; setItems(next.map((entry, order) => ({ ...entry, draft: { ...entry.draft, order } }))); }}>↓</button></div></div>
        <label className="admin-field">Title<input value={item.draft.title} onChange={(event) => change(item.id, "title", event.target.value)} /></label><label className="admin-field">Description<textarea rows={2} value={item.draft.description} onChange={(event) => change(item.id, "description", event.target.value)} /></label><label className="admin-field">Alt text<input value={item.draft.altText} onChange={(event) => change(item.id, "altText", event.target.value)} /></label><label className="admin-field">Category<select value={item.draft.category} onChange={(event) => change(item.id, "category", event.target.value)}>{!categories.includes(item.draft.category) && <option>{item.draft.category}</option>}{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="admin-field">Replace image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); try { const uploaded = await uploadCmsImage(file, `website/gallery/${item.id}/${crypto.randomUUID()}`); setItems((list) => list?.map((entry) => entry.id === item.id ? { ...entry, draft: { ...entry.draft, ...uploaded } } : entry) ?? null); setMessage("Replacement uploaded as a draft. Publish to make it public."); } catch (reason) { setError(reason instanceof Error ? reason.message : "Replacement failed."); } finally { setBusy(false); event.target.value = ""; } }} /></label>
        <div className="admin-action-row"><button className="btn btn--secondary" disabled={busy} onClick={() => void save(item, false)}>Save draft</button><button className="btn btn--primary" disabled={busy || !item.draft.altText.trim()} onClick={() => void save(item, true)}>{item.isPublished ? "Publish changes" : "Publish"}</button>{item.isPublished && <button className="admin-text-button" disabled={busy} onClick={async () => { if (!window.confirm("Unpublish this image?")) return; setBusy(true); try { await publishGalleryItem(item.id, item.draft, false); await refresh(); setMessage("Image unpublished."); } catch { setError("Image could not be unpublished."); } finally { setBusy(false); } }}>Unpublish</button>}<button className="admin-text-button danger" disabled={busy} onClick={async () => { if (!window.confirm("Delete this gallery image and its Storage file?")) return; setBusy(true); try { await deleteGalleryItem(item.id); setMessage("Gallery image deleted."); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Image could not be deleted."); } finally { setBusy(false); } }}>Delete</button></div>
      </div>
    </article>)}</div>}
  </>;
}

function EnquiryManager() {
  const [items, setItems] = useState<any[] | null>(null); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const refresh = () => listEnquiries().then(setItems).catch(() => setError("Enquiries could not be loaded."));
  useEffect(() => { void refresh(); }, []);
  return <><header className="admin-heading"><div><p className="eyebrow">Incoming requests</p><h1>Enquiries</h1><p>Customer submissions are visible only to verified administrators.</p></div></header><Notice message={message} /><Notice message={error} error />
    {!items ? <section className="admin-panel">Loading enquiries…</section> : !items.length ? <section className="admin-empty">No enquiries yet.</section> : <div className="admin-enquiry-list">{items.map((item) => <article className="admin-panel" key={item.id}><div className="admin-panel-head"><div><h2>{item.name}</h2><p>{item.companyName || "No company supplied"}</p></div><select aria-label={`Status for ${item.name}`} value={item.status} onChange={async (event) => { try { await updateEnquiryStatus(item.id, event.target.value); setMessage("Enquiry status updated."); await refresh(); } catch { setError("Status could not be updated."); } }}><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></select></div>
      <dl className="admin-enquiry-details"><div><dt>Phone</dt><dd><a href={`tel:${item.phone}`}>{item.phone || "—"}</a></dd></div><div><dt>Email</dt><dd><a href={`mailto:${item.email}`}>{item.email}</a></dd></div><div><dt>Goods</dt><dd>{item.goodsType || "—"}</dd></div><div><dt>Duration</dt><dd>{item.storageDuration || "—"}</dd></div><div><dt>Space</dt><dd>{item.requiredSpace || "—"}</dd></div><div className="wide"><dt>Message</dt><dd>{item.message || "—"}</dd></div></dl><button className="admin-text-button danger" onClick={async () => { if (!window.confirm("Delete this enquiry?")) return; try { await deleteEnquiry(item.id); setMessage("Enquiry deleted."); await refresh(); } catch { setError("Enquiry could not be deleted."); } }}>Delete enquiry</button>
    </article>)}</div>}
  </>;
}

function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings>(siteDefaults as SiteSettings); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { getAdminSettings().then((result) => { setSettings(result.draft); setLoading(false); }).catch(() => { setError("Settings could not be loaded."); setLoading(false); }); }, []);
  const set = (key: keyof SiteSettings, value: any) => setSettings((current) => ({ ...current, [key]: value }));
  const save = async (publish: boolean) => { setBusy(true); setError(""); setMessage(""); try { if (publish) { await publishSettings(settings); await refreshSiteSettings(); setMessage("Settings published across the website."); } else { await saveSettingsDraft(settings); setMessage("Settings draft saved. Public settings are unchanged."); } } catch { setError("Settings could not be saved."); } finally { setBusy(false); } };
  const fields: [keyof SiteSettings, string][] = [["companyName", "Company name"], ["companyDescription", "Company description"], ["phone", "Primary phone"], ["secondaryPhone", "Secondary phone"], ["email", "Business email"], ["mapUrl", "Google Maps URL"], ["footerText", "Footer description"]];
  if (loading) return <section className="admin-panel">Loading settings…</section>;
  return <><header className="admin-heading"><div><p className="eyebrow">Public website</p><h1>Settings</h1><p>Edit verified company details, contact links, footer copy and social URLs.</p></div></header><Notice message={message} /><Notice message={error} error />
    <section className="admin-panel admin-form-grid"><h2>Company and contact</h2>{fields.map(([key, label]) => <label className={`admin-field ${["companyDescription", "footerText"].includes(key) ? "wide" : ""}`} key={key}>{label}{["companyDescription", "footerText"].includes(key) ? <textarea rows={3} value={(settings as any)[key] ?? ""} onChange={(event) => set(key, event.target.value)} /> : <input type={key === "email" ? "email" : "text"} value={(settings as any)[key] ?? ""} onChange={(event) => set(key, event.target.value)} />}</label>)}
      <h2 className="wide">Social links</h2>{["facebook", "instagram", "linkedin", "other"].map((key) => <label className="admin-field" key={key}>{key[0].toUpperCase() + key.slice(1)} URL<input value={settings.socialLinks?.[key] ?? ""} onChange={(event) => set("socialLinks", { ...settings.socialLinks, [key]: event.target.value })} /></label>)}
      <p className="admin-muted wide">No street address is set. Add one only after the company confirms it.</p>
    </section><div className="admin-sticky-actions"><span>Saving a draft does not change the public website.</span><button className="btn btn--secondary" disabled={busy} onClick={() => void save(false)}>Save draft</button><button className="btn btn--primary" disabled={busy} onClick={() => void save(true)}>{busy ? "Publishing…" : "Publish settings"}</button></div>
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
