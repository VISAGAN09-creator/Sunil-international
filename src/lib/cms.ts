import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query,
  serverTimestamp, setDoc, startAfter, where, writeBatch, type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import siteDefaults from "@/lib/siteSettingsDefaults.json";
import pageDefaults from "@/lib/cmsDefaults.json";

export const PAGE_SLUGS = ["home", "about", "warehouse-facilities", "infrastructure", "gallery", "contact"] as const;
export const PAGE_LABELS: Record<string, string> = { home: "Homepage", about: "About Us", "warehouse-facilities": "Warehouse Facilities", infrastructure: "Infrastructure", gallery: "Gallery", contact: "Contact Us" };
export const SECTION_TYPES = ["hero", "textImage", "imageGallery", "featureCards", "statistics", "visionMission", "whyChooseUs", "callToAction", "contactInformation", "customContent"] as const;
export type SectionType = typeof SECTION_TYPES[number];
export type ContentItem = { title: string; description?: string; value?: string; imageUrl?: string; altText?: string };
export type SectionData = { order: number; heading?: string; subheading?: string; description?: string; imageUrl?: string; imageStoragePath?: string; altText?: string; imageSide?: string; primaryButtonText?: string; primaryButtonUrl?: string; secondaryButtonText?: string; secondaryButtonUrl?: string; buttonText?: string; buttonUrl?: string; items?: ContentItem[] };
export type CmsSection = { id: string; type: SectionType; draft: SectionData; published?: SectionData | null; isPublished: boolean; publish?: boolean };
export type PageFields = { pageTitle: string; pageDescription: string; metaTitle: string; metaDescription: string };
export type SiteSettings = typeof siteDefaults & { phone: string; secondaryPhone: string; email: string; mapUrl: string; socialLinks: Record<string, string>; footerText: string; companyName: string; companyDescription: string };
export type GalleryFields = { title: string; description: string; altText: string; category: string; imageUrl: string; storagePath: string; order: number };

const requireDb = () => { if (!db) throw new Error("Firebase is not configured. Enter the Firebase Web app values in .env."); return db; };
const requireStorage = () => { if (!storage) throw new Error("Firebase Storage is not configured."); return storage; };
const pageSeed = (slug: string) => (pageDefaults as Record<string, any>)[slug];
const sectionDraftPath = (database: NonNullable<typeof db>, slug: string) => collection(database, "pageDrafts", slug, "sections");

export async function getPublishedPage(slug: string) {
  const database = requireDb();
  const pageSnapshot = await getDoc(doc(database, "pages", slug));
  if (!pageSnapshot.exists() || pageSnapshot.data().isPublished !== true) return null;
  const sections = await getDocs(query(collection(database, "pages", slug, "sections"), where("isPublished", "==", true), orderBy("publishedOrder"), limit(450)));
  return { ...pageSnapshot.data(), sections: sections.docs.map((item) => ({ id: item.id, type: item.data().type, ...(item.data().content ?? {}) })) };
}

export async function getAdminPage(slug: string): Promise<{ page: PageFields; sections: CmsSection[]; isPublished: boolean; exists: boolean }> {
  const database = requireDb();
  const pageRef = doc(database, "pages", slug);
  const draftRef = doc(database, "pageDrafts", slug);
  const [publicPage, privatePage, publicSections, privateSections] = await Promise.all([
    getDoc(pageRef), getDoc(draftRef), getDocs(collection(database, "pages", slug, "sections")), getDocs(sectionDraftPath(database, slug)),
  ]);
  const publishedById = new Map(publicSections.docs.map((item) => [item.id, item.data()]));
  const sections: CmsSection[] = privateSections.docs.map((item) => ({ id: item.id, type: item.data().type, draft: item.data().draft, published: publishedById.get(item.id)?.content ?? null, isPublished: publishedById.has(item.id), publish: item.data().publish ?? publishedById.has(item.id) }));
  const seeded = pageSeed(slug);
  if (!privateSections.size && !privatePage.exists() && !publicPage.exists()) seeded.sections.forEach((section: any, order: number) => {
    const { id, type, ...content } = section;
    sections.push({ id, type, draft: { ...content, order }, published: null, isPublished: false, publish: true });
  });
  const page = privatePage.data()?.draft ?? publicPage.data() ?? seeded;
  return {
    page: { pageTitle: page.pageTitle, pageDescription: page.pageDescription, metaTitle: page.metaTitle, metaDescription: page.metaDescription },
    sections: sections.sort((a, b) => a.draft.order - b.draft.order),
    isPublished: publicPage.exists(), exists: publicPage.exists() || privatePage.exists(),
  };
}

export async function getAdminPageStatuses() {
  const database = requireDb();
  return Promise.all(PAGE_SLUGS.map(async (slug) => {
    const [publicPage, privatePage] = await Promise.all([getDoc(doc(database, "pages", slug)), getDoc(doc(database, "pageDrafts", slug))]);
    return { slug, pageTitle: privatePage.data()?.draft?.pageTitle ?? publicPage.data()?.pageTitle ?? pageSeed(slug).pageTitle, isPublished: publicPage.exists(), updatedAt: privatePage.data()?.updatedAt ?? publicPage.data()?.updatedAt ?? null };
  }));
}

export async function getAdminSectionCounts() {
  const database = requireDb();
  const counts = await Promise.all(PAGE_SLUGS.map(async (slug) => {
    const [published, drafts] = await Promise.all([
      getDocs(collection(database, "pages", slug, "sections")),
      getDocs(sectionDraftPath(database, slug)),
    ]);
    const liveById = new Map(published.docs.filter((item) => item.data().isPublished === true).map((item) => [item.id, item.data()]));
    const unpublishedDrafts = drafts.docs.filter((item) => {
      const data = item.data(); const live = liveById.get(item.id);
      if (!live || data.publish === false) return true;
      const { imageUrl, ...content } = data.draft ?? {};
      return live.type !== data.type || live.publishedOrder !== data.order || JSON.stringify(live.content) !== JSON.stringify(content);
    }).length;
    return { published: liveById.size, drafts: unpublishedDrafts };
  }));
  return counts.reduce((total, item) => ({ published: total.published + item.published, drafts: total.drafts + item.drafts }), { published: 0, drafts: 0 });
}

export async function savePageDraft(slug: string, page: PageFields, sections: CmsSection[]) {
  const database = requireDb();
  if (sections.length > 240) throw new Error("A page has too many sections to save at once.");
  const batch = writeBatch(database);
  const currentPublicPage = await getDoc(doc(database, "pages", slug));
  batch.set(doc(database, "pageDrafts", slug), { slug, draft: page, isPublished: currentPublicPage.exists(), updatedAt: serverTimestamp() });
  const currentDrafts = await getDocs(sectionDraftPath(database, slug));
  const nextIds = new Set(sections.map((section) => section.id));
  currentDrafts.docs.forEach((item) => { if (!nextIds.has(item.id)) batch.delete(item.ref); });
  sections.forEach((section) => batch.set(doc(database, "pageDrafts", slug, "sections", section.id), { type: section.type, draft: section.draft, order: section.draft.order, publish: section.publish ?? true, updatedAt: serverTimestamp() }));
  await batch.commit();
}

export async function publishPage(slug: string, page: PageFields, sections: CmsSection[]) {
  const database = requireDb();
  if (sections.length > 120) throw new Error("A page has too many sections to publish at once.");
  const batch = writeBatch(database);
  const [currentDrafts, currentPublished] = await Promise.all([getDocs(sectionDraftPath(database, slug)), getDocs(collection(database, "pages", slug, "sections"))]);
  const draftIds = new Set(sections.map((section) => section.id));
  const publishedIds = new Set(sections.filter((section) => section.publish !== false).map((section) => section.id));
  currentDrafts.docs.forEach((item) => { if (!draftIds.has(item.id)) batch.delete(item.ref); });
  currentPublished.docs.forEach((item) => { if (!publishedIds.has(item.id)) batch.delete(item.ref); });
  batch.set(doc(database, "pages", slug), { slug, ...page, isPublished: true, updatedAt: serverTimestamp() });
  batch.set(doc(database, "pageDrafts", slug), { slug, draft: page, isPublished: true, updatedAt: serverTimestamp() });
  sections.forEach((section) => {
    if (section.publish === false) {
      batch.set(doc(database, "pageDrafts", slug, "sections", section.id), { type: section.type, draft: section.draft, order: section.draft.order, publish: false, updatedAt: serverTimestamp() });
      return;
    }
    const { imageUrl, ...content } = section.draft;
    batch.set(doc(database, "pages", slug, "sections", section.id), { type: section.type, content, isPublished: true, publishedOrder: section.draft.order, updatedAt: serverTimestamp() });
    batch.set(doc(database, "pageDrafts", slug, "sections", section.id), { type: section.type, draft: section.draft, order: section.draft.order, publish: true, updatedAt: serverTimestamp() });
  });
  await batch.commit();
}

export async function unpublishPage(slug: string) { await deleteDoc(doc(requireDb(), "pages", slug)); }

export async function getPublishedSettings(): Promise<SiteSettings> {
  const snapshot = await getDoc(doc(requireDb(), "siteSettings", "general"));
  return { ...siteDefaults, ...(snapshot.data() ?? {}) } as SiteSettings;
}

export async function getAdminSettings() {
  const database = requireDb();
  const [draftSnapshot, publishedSnapshot] = await Promise.all([getDoc(doc(database, "siteSettingsDraft", "general")), getDoc(doc(database, "siteSettings", "general"))]);
  const fallback = { ...siteDefaults, socialLinks: {} };
  const saved = draftSnapshot.data()?.draft ?? publishedSnapshot.data() ?? {};
  const values = Object.fromEntries(Object.keys(fallback).map((key) => [key, saved[key] ?? fallback[key]]));
  return { draft: { ...values, socialLinks: { ...fallback.socialLinks, ...(saved.socialLinks ?? {}) } } as SiteSettings, isPublished: publishedSnapshot.exists() };
}

export async function saveSettingsDraft(settings: SiteSettings) { await setDoc(doc(requireDb(), "siteSettingsDraft", "general"), { draft: settings, updatedAt: serverTimestamp() }); }

export async function publishSettings(settings: SiteSettings) {
  const database = requireDb(); const batch = writeBatch(database);
  batch.set(doc(database, "siteSettings", "general"), { ...settings, isPublished: true, updatedAt: serverTimestamp() });
  batch.set(doc(database, "siteSettingsDraft", "general"), { draft: settings, updatedAt: serverTimestamp() });
  await batch.commit();
}

export async function listPublishedGallery(after?: QueryDocumentSnapshot<DocumentData>) {
  const database = requireDb(); const constraints: any[] = [where("isPublished", "==", true), orderBy("displayOrder"), limit(24)];
  if (after) constraints.splice(2, 0, startAfter(after));
  const result = await getDocs(query(collection(database, "gallery"), ...constraints));
  return { items: result.docs.map((item) => ({ id: item.id, ...item.data() })), last: result.docs[result.docs.length - 1], hasMore: result.size === 24 };
}

export async function listAdminGallery() {
  const database = requireDb();
  const [drafts, live] = await Promise.all([getDocs(query(collection(database, "galleryDrafts"), orderBy("draftOrder"))), getDocs(collection(database, "gallery"))]);
  const published = new Map(live.docs.map((item) => [item.id, item.data()]));
  return drafts.docs.map((item) => ({ id: item.id, draft: item.data().draft, published: published.get(item.id) ?? null, isPublished: published.has(item.id) }));
}

export async function createGalleryItems(files: File[], category: string) {
  const database = requireDb(); files.forEach(validateImage);
  const current = await getDocs(collection(database, "galleryDrafts")); let order = current.size;
  for (const file of files) {
    const id = crypto.randomUUID(); const path = `website/gallery/${id}/${crypto.randomUUID()}`;
    const imageRef = ref(requireStorage(), path);
    await uploadBytes(imageRef, file, { contentType: file.type, cacheControl: "public,max-age=3600" });
    const fields: GalleryFields = { title: file.name.replace(/\.[^.]+$/, ""), description: "", altText: "", category, imageUrl: await getDownloadURL(imageRef), storagePath: path, order: order++ };
    await setDoc(doc(database, "galleryDrafts", id), { draft: fields, draftOrder: fields.order, updatedAt: serverTimestamp() });
  }
}

export async function saveGalleryDraft(id: string, fields: GalleryFields) { await setDoc(doc(requireDb(), "galleryDrafts", id), { draft: fields, draftOrder: fields.order, updatedAt: serverTimestamp() }); }

export async function publishGalleryItem(id: string, fields: GalleryFields, isPublished: boolean) {
  const database = requireDb(); const publicRef = doc(database, "gallery", id); const draftRef = doc(database, "galleryDrafts", id);
  const previous = await getDoc(publicRef); const oldPath = previous.data()?.storagePath;
  const batch = writeBatch(database);
  if (isPublished) {
    const { imageUrl, order, ...content } = fields;
    batch.set(publicRef, { ...content, displayOrder: order, isPublished: true, updatedAt: serverTimestamp() });
  } else batch.delete(publicRef);
  batch.set(draftRef, { draft: fields, draftOrder: fields.order, updatedAt: serverTimestamp() });
  await batch.commit();
  if (oldPath && oldPath !== fields.storagePath && !(await isStoragePathReferenced(oldPath, id))) {
    try { await deleteObject(ref(requireStorage(), oldPath)); } catch { /* The published record is valid; a failed old-file cleanup leaves an unused object. */ }
  }
}

export async function uploadCmsImage(file: File, path: string) {
  validateImage(file); const imageRef = ref(requireStorage(), path);
  await uploadBytes(imageRef, file, { contentType: file.type, cacheControl: "public,max-age=3600" });
  return { imageUrl: await getDownloadURL(imageRef), imageStoragePath: path };
}

export async function deleteGalleryItem(id: string) {
  const database = requireDb();
  const [draft, published] = await Promise.all([getDoc(doc(database, "galleryDrafts", id)), getDoc(doc(database, "gallery", id))]);
  if (!draft.exists() && !published.exists()) return;
  const paths = [...new Set([draft.data()?.draft?.storagePath, published.data()?.storagePath].filter(Boolean))] as string[];
  for (const path of paths) if (await isStoragePathReferenced(path, id)) throw new Error("This image is still used by page or site content. Remove those references before deleting it.");
  const batch = writeBatch(database); batch.delete(doc(database, "gallery", id)); batch.delete(doc(database, "galleryDrafts", id)); await batch.commit();
  for (const path of paths) { try { await deleteObject(ref(requireStorage(), path)); } catch { /* A missing object can be removed from Storage separately. */ } }
}

async function isStoragePathReferenced(path: string, excludeGalleryId: string) {
  const database = requireDb();
  const [gallery, galleryDrafts, settings, settingsDraft, pages, pageDrafts] = await Promise.all([
    getDocs(collection(database, "gallery")), getDocs(collection(database, "galleryDrafts")),
    getDoc(doc(database, "siteSettings", "general")), getDoc(doc(database, "siteSettingsDraft", "general")),
    getDocs(collection(database, "pages")), getDocs(collection(database, "pageDrafts")),
  ]);
  if (gallery.docs.some((item) => item.id !== excludeGalleryId && containsValue(item.data(), path))) return true;
  if (galleryDrafts.docs.some((item) => item.id !== excludeGalleryId && containsValue(item.data(), path))) return true;
  if ((settings.exists() && containsValue(settings.data(), path)) || (settingsDraft.exists() && containsValue(settingsDraft.data(), path))) return true;
  for (const parent of [...pages.docs, ...pageDrafts.docs]) {
    const sections = await getDocs(collection(database, parent.ref.parent.id, parent.id, "sections"));
    if (sections.docs.some((item) => containsValue(item.data(), path))) return true;
  }
  return false;
}

function containsValue(value: unknown, target: string): boolean {
  if (value === target) return true;
  if (Array.isArray(value)) return value.some((item) => containsValue(item, target));
  return !!value && typeof value === "object" && Object.values(value).some((item) => containsValue(item, target));
}

function validateImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) throw new Error("Choose a JPEG, PNG, WebP, or GIF image.");
  if (!file.size || file.size > 10 * 1024 * 1024) throw new Error("Each image must be smaller than 10 MB.");
}

export async function submitEnquiry(values: Record<string, string>) {
  await addDoc(collection(requireDb(), "enquiries"), {
    name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim(), companyName: values.companyName.trim(),
    goodsType: values.goodsType.trim(), storageDuration: values.storageDuration.trim(), requiredSpace: values.requiredSpace.trim(),
    message: values.message.trim(), status: "pending", createdAt: serverTimestamp(),
  });
}

export async function listEnquiries() {
  const result = await getDocs(query(collection(requireDb(), "enquiries"), orderBy("createdAt", "desc"), limit(100)));
  return result.docs.map((item) => ({ id: item.id, ...item.data() }));
}
export async function updateEnquiryStatus(id: string, status: string) {
  if (!["pending", "contacted", "resolved"].includes(status)) throw new Error("Choose a valid enquiry status.");
  await setDoc(doc(requireDb(), "enquiries", id), { status, updatedAt: serverTimestamp() }, { merge: true });
}
export async function deleteEnquiry(id: string) { await deleteDoc(doc(requireDb(), "enquiries", id)); }
