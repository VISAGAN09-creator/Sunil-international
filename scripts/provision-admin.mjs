import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { readFile } from "node:fs/promises";

const settings = JSON.parse(await readFile(new URL("../src/lib/siteSettingsDefaults.json", import.meta.url), "utf8"));
const pageDefaults = JSON.parse(await readFile(new URL("../src/lib/cmsDefaults.json", import.meta.url), "utf8"));

const [projectId, adminEmail = "sales@sunil-international.com"] = process.argv.slice(2);

if (!projectId) {
  console.error("Usage: node scripts/provision-admin.mjs <firebase-project-id> [admin-email]");
  process.exit(1);
}

initializeApp({ credential: applicationDefault(), projectId });

const auth = getAuth();
const user = await auth.getUserByEmail(adminEmail);
if (!user.emailVerified) {
  throw new Error(`${adminEmail} must verify their email before administrator access is granted.`);
}

const database = getFirestore();
const batch = database.batch();
const generalSettings = database.doc("siteSettings/general");
const savedSettings = await generalSettings.get();
const settingsValues = { ...settings, ...(savedSettings.data() ?? {}) };
delete settingsValues.draft;
delete settingsValues.published;
delete settingsValues.updatedAt;
delete settingsValues.isPublished;
if (!savedSettings.exists || savedSettings.data().isPublished !== true) batch.set(generalSettings, { ...settingsValues, isPublished: true, updatedAt: new Date() });
const settingsDraft = database.doc("siteSettingsDraft/general");
if (!(await settingsDraft.get()).exists) batch.create(settingsDraft, { draft: settingsValues, updatedAt: new Date() });
for (const [slug, defaults] of Object.entries(pageDefaults)) {
  const pageRef = database.doc(`pages/${slug}`);
  const pageDraftRef = database.doc(`pageDrafts/${slug}`);
  const savedPage = await pageRef.get();
  const savedPageDraft = await pageDraftRef.get();
  const { sections, ...defaultPage } = defaults;
  const page = savedPage.data() ?? { slug, ...defaultPage, isPublished: true, updatedAt: new Date() };
  if (!savedPage.exists) batch.create(pageRef, page);
  if (!savedPageDraft.exists) {
    const draft = { pageTitle: page.pageTitle, pageDescription: page.pageDescription, metaTitle: page.metaTitle, metaDescription: page.metaDescription };
    batch.create(pageDraftRef, { slug, draft, isPublished: true, updatedAt: new Date() });
  }
  const pageSections = await pageRef.collection("sections").get();
  const draftSections = await pageDraftRef.collection("sections").get();
  const savedSectionIds = new Set(pageSections.docs.map(({ id }) => id));
  const draftSectionIds = new Set(draftSections.docs.map(({ id }) => id));
  const sectionsToSeed = savedPage.exists
    ? pageSections.docs.map((section, order) => ({
        id: section.id,
        type: section.data().type,
        content: { ...section.data().content, order: section.data().content?.order ?? section.data().publishedOrder ?? order },
      }))
    : sections.map((section, order) => { const { id, type, ...content } = section; return { id, type, content: { ...content, order: content.order ?? order } }; });
  for (const section of sectionsToSeed) {
    const order = section.content.order;
    if (!savedSectionIds.has(section.id)) batch.create(pageRef.collection("sections").doc(section.id), { type: section.type, content: section.content, isPublished: true, publishedOrder: order, updatedAt: new Date() });
    if (!draftSectionIds.has(section.id)) batch.create(pageDraftRef.collection("sections").doc(section.id), { type: section.type, draft: section.content, order, publish: true, updatedAt: new Date() });
  }
}
await batch.commit();
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });

console.log(`Administrator claim granted to verified ${adminEmail}. Initial site settings and page content were added only where missing.`);
