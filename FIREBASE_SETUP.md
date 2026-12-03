# Firebase CMS setup

The site uses the existing Vite/React application and Firebase Hosting. No separate admin site or external hosting provider is configured. Public content is stored separately from admin drafts so public Firestore reads can only return published records.

## 1. Firebase Console setup

In Firebase Console:

1. Select the project and register a Web app under Project settings.
2. Copy the Web app config values into the blank entries in the root `.env`: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`. These are client identifiers, not service-account credentials. `.env` is ignored by Git; `.env.example` lists the variable names.
3. Create/enable Cloud Firestore and Firebase Storage in the same project. The Storage rules use `firestore.get`, so enable the cross-service permissions prompt when deploying those rules.
4. Enable Email/Password sign-in in Authentication. Create `sales@sunil-international.com`, verify control of that mailbox, and mark the account verified only after verification. There is no public sign-up flow.
5. If App Check is enabled, register the web app for reCAPTCHA v3, put its site key in `VITE_FIREBASE_APP_CHECK_SITE_KEY`, and enable App Check enforcement for the Firebase services after validating production traffic.

Do not put service-account keys or Admin SDK credentials in `.env`, browser code, or Git. Confirmed company and address details from the supplied `content.md` are in `src/lib/siteSettingsDefaults.json`; the Google Maps URL remains the separately configured link.

## 2. First administrator and initial content

Provisioning is performed by a trusted operator using Google Application Default Credentials. Install/authenticate the Google Cloud CLI with permissions to manage Firebase Authentication users/custom claims and Firestore, then run:

```sh
gcloud auth application-default login
node scripts/provision-admin.mjs <firebase-project-id>
```

The script refuses to grant the role until the intended account exists and has a verified email. It then adds the trusted `admin: true` custom claim and seeds the initial published pages and company settings only when missing. It does not grant access merely because a user signed up with the company email. After provisioning, sign out and back in to refresh the ID token. To provision a replacement administrator, use a trusted Admin SDK operator procedure to verify the account and set/clear its custom claims; never expose Admin SDK credentials to the browser.

## 3. Data model

- `pages/{slug}` and `pages/{slug}/sections/{sectionId}` contain published page metadata and published sections.
- `pageDrafts/{slug}` and its `sections` subcollection contain admin-only draft copies, including each section's publish checkbox.
- `gallery/{id}` stores published image metadata and a Storage path. `galleryDrafts/{id}` stores private editable metadata and its preview URL.
- `siteSettings/general` is public published company/contact/footer content. `siteSettingsDraft/general` is admin-only.
- `enquiries/{id}` allows constrained public submission but only administrator reads, updates, and deletes.

Images are stored in Firebase Storage under `website/gallery/` and `website/pages/`. Storage read rules check the matching published Firestore record before allowing public image reads. Files are type-checked and limited to 10 MiB in the browser and Storage rules.

## 4. Local development and tests

```sh
npm install
npm run dev
npm test
npm run test:rules
```

The rules suite uses the Firestore and Storage emulators. Install a supported Java runtime and make `java` available on `PATH` before `npm run test:rules`. Emulator test project IDs are local `demo-*` IDs and do not access production Firebase.

## 5. Deploy

Build and deploy Hosting manually:

```sh
npm run build
firebase login
firebase use <project-id>
firebase deploy --only hosting
```

The Hosting target is `dist`; the SPA rewrite serves direct public routes and `/admin` nested routes on refresh. No existing API or Functions rewrites were present, and none were added.

Deploy the security configuration separately when ready:

```sh
firebase deploy --only firestore:rules,firestore:indexes,storage
```

`firebase.json` points to `firestore.rules`, `firestore.indexes.json`, and `storage.rules`. If the Firebase CLI asks to authorize Storage access to Firestore, approve that cross-service rules permission. No deployment is run by this project setup.
