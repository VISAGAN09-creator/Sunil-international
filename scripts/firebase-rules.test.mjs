import { readFile } from "node:fs/promises";
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { getBytes, ref, uploadBytes } from "firebase/storage";

const env = await initializeTestEnvironment({
  projectId: "demo-sunil-cms",
  firestore: { rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8") },
  storage: { rules: await readFile(new URL("../storage.rules", import.meta.url), "utf8") },
});
const admin = env.authenticatedContext("administrator", { admin: true });
const visitor = env.unauthenticatedContext();

before(async () => { await env.clearFirestore(); await env.clearStorage(); });
beforeEach(async () => { await env.clearFirestore(); await env.clearStorage(); });
after(async () => { await env.cleanup(); });

async function seedPublishedPage() {
  await env.withSecurityRulesDisabled(async (context) => {
    const database = context.firestore();
    await setDoc(doc(database, "pages", "about"), { slug: "about", pageTitle: "About", pageDescription: "About text", metaTitle: "About", metaDescription: "About SEO", isPublished: true, updatedAt: new Date() });
    await setDoc(doc(database, "pages", "about", "sections", "intro"), { type: "customContent", content: { order: 0, heading: "Live heading", description: "Published copy" }, isPublished: true, publishedOrder: 0, updatedAt: new Date() });
    await setDoc(doc(database, "pages", "leak"), { slug: "leak", pageTitle: "Public", pageDescription: "", metaTitle: "", metaDescription: "", draft: { secret: "must stay hidden" }, isPublished: true, updatedAt: new Date() });
    await setDoc(doc(database, "pageDrafts", "about"), { slug: "about", draft: { pageTitle: "Draft title", pageDescription: "Private text", metaTitle: "Draft", metaDescription: "Private SEO" }, isPublished: true, updatedAt: new Date() });
    await setDoc(doc(database, "pageDrafts", "about", "sections", "intro"), { type: "customContent", draft: { order: 0, heading: "Draft heading", description: "Private section" }, order: 0, updatedAt: new Date() });
    await setDoc(doc(database, "gallery", "photo1"), { title: "Live photo", description: "", altText: "Warehouse", category: "Infrastructure", storagePath: "website/gallery/photo1/asset1", displayOrder: 0, isPublished: true, updatedAt: new Date() });
    await setDoc(doc(database, "galleryDrafts", "photo1"), { draft: { title: "Draft photo", description: "Private", altText: "Warehouse", category: "Infrastructure", imageUrl: "https://example.invalid/draft.jpg", storagePath: "website/gallery/photo1/asset1", order: 0 }, draftOrder: 0, updatedAt: new Date() });
    await setDoc(doc(database, "enquiries", "private1"), { name: "Customer", status: "pending", createdAt: new Date() });
  });
}

describe("Firestore CMS security rules", () => {
  it("allows public reads of published pages but never returns private draft documents", async () => {
    await seedPublishedPage();
    const database = visitor.firestore();
    const page = await assertSucceeds(getDoc(doc(database, "pages", "about")));
    assert.equal(page.data().pageTitle, "About");
    assert.equal("draft" in page.data(), false);
    const sections = await assertSucceeds(getDocs(query(collection(database, "pages", "about", "sections"), where("isPublished", "==", true), orderBy("publishedOrder"), limit(450))));
    assert.equal(sections.docs[0].data().content.heading, "Live heading");
    await assertFails(getDoc(doc(database, "pageDrafts", "about")));
    await assertFails(getDoc(doc(database, "pages", "leak")));
    await assertFails(getDocs(collection(database, "pageDrafts")));
    await assertFails(getDoc(doc(database, "pages", "missing")));
  });

  it("keeps gallery drafts and enquiry records private while allowing validated submissions", async () => {
    await seedPublishedPage();
    const database = visitor.firestore();
    const gallery = await assertSucceeds(getDocs(query(collection(database, "gallery"), where("isPublished", "==", true), orderBy("displayOrder"), limit(24))));
    assert.equal(gallery.docs[0].data().title, "Live photo");
    assert.equal("imageUrl" in gallery.docs[0].data(), false);
    await assertFails(getDoc(doc(database, "galleryDrafts", "photo1")));
    await assertFails(getDocs(collection(database, "enquiries")));
    const enquiry = { name: "A Customer", phone: "+91 90000 00000", email: "customer@example.com", companyName: "Example Co", goodsType: "Commercial goods", storageDuration: "Three months", requiredSpace: "100 sq ft", message: "Please contact me", status: "pending", createdAt: serverTimestamp() };
    await assertSucceeds(setDoc(doc(database, "enquiries", "new"), enquiry));
    await assertFails(setDoc(doc(database, "enquiries", "bad"), { ...enquiry, status: "resolved", isAdmin: true }));
    await assertFails(setDoc(doc(database, "pages", "attacker"), { slug: "attacker", pageTitle: "Injected", pageDescription: "", metaTitle: "", metaDescription: "", isPublished: true, updatedAt: serverTimestamp() }));
  });

  it("allows verified custom-claim admins to publish valid content and update enquiry status", async () => {
    await seedPublishedPage();
    const database = admin.firestore();
    await assertSucceeds(setDoc(doc(database, "pages", "about"), { slug: "about", pageTitle: "New", pageDescription: "Intro", metaTitle: "Title", metaDescription: "Description", isPublished: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(database, "pageDrafts", "about"), { slug: "about", draft: { pageTitle: "Draft", pageDescription: "Draft", metaTitle: "Draft", metaDescription: "Draft" }, isPublished: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(database, "enquiries", "private1"), { status: "contacted", updatedAt: serverTimestamp() }, { merge: true }));
    await assertFails(setDoc(doc(database, "pages", "about"), { slug: "about", pageTitle: "Bad", draft: { secret: "leak" }, isPublished: true, updatedAt: serverTimestamp() }));
  });
});

describe("Cloud Storage CMS security rules", () => {
  it("limits image reads to admins or exact published Firestore references", async () => {
    await seedPublishedPage();
    const adminStorage = admin.storage();
    await assertSucceeds(uploadBytes(ref(adminStorage, "website/gallery/photo1/asset1"), new Uint8Array([1, 2, 3]), { contentType: "image/png" }));
    await assertSucceeds(getBytes(ref(visitor.storage(), "website/gallery/photo1/asset1")));
    await assertFails(getBytes(ref(visitor.storage(), "website/gallery/photo1/other-asset")));
    await assertSucceeds(uploadBytes(ref(adminStorage, "website/gallery/draft-photo/asset2"), new Uint8Array([1, 2]), { contentType: "image/jpeg" }));
    await assertFails(getBytes(ref(visitor.storage(), "website/gallery/draft-photo/asset2")));
    await assertFails(uploadBytes(ref(visitor.storage(), "website/gallery/visitor/asset3"), new Uint8Array([1]), { contentType: "image/png" }));
    await assertFails(uploadBytes(ref(adminStorage, "website/gallery/photo1/bad-file"), new Uint8Array([1]), { contentType: "text/plain" }));
  });
});
