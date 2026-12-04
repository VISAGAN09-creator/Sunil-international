import { useEffect, useState } from "react";
import { db, firebaseConfigured } from "@/lib/firebase";
import { getPublishedPage, getPublishedSettings, type PublishedPage, type SiteSettings } from "@/lib/cms";
import siteDefaults from "@/lib/siteSettingsDefaults.json";

const CACHE_TTL_MS = 60_000;
const STALE_MAX_MS = 15 * 60_000;
const PAGE_STORAGE_PREFIX = "si_cms_page_v1:";
const SETTINGS_STORAGE_KEY = "si_cms_settings_v1";
const CMS_CHANNEL_NAME = "sunil-cms-updates";

type CachedEntry<T> = { value: T; fetchedAt: number };

const pageCache = new Map<string, CachedEntry<PublishedPage | null>>();
const pageInFlight = new Map<string, Promise<PublishedPage | null>>();
const pageListeners = new Map<string, Set<(page: PublishedPage | null) => void>>();

let settingsCache: CachedEntry<SiteSettings> | null = null;
let settingsInFlight: Promise<SiteSettings> | null = null;
const settingsListeners = new Set<(settings: SiteSettings) => void>();

const galleryListeners = new Set<() => void>();

const mergeSettings = (value: Partial<SiteSettings> | undefined): SiteSettings => ({
  ...(siteDefaults as SiteSettings),
  ...(value ?? {}),
  socialLinks: { ...(siteDefaults.socialLinks as Record<string, string>), ...(value?.socialLinks ?? {}) },
});

function readSessionCache<T>(key: string): CachedEntry<T> | null {
  try {
    if (typeof window === "undefined" || typeof window.sessionStorage?.getItem !== "function") return null;
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry<T>;
    if (!parsed || typeof parsed.fetchedAt !== "number") return null;
    if (Date.now() - parsed.fetchedAt > STALE_MAX_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSessionCache<T>(key: string, entry: CachedEntry<T>) {
  try {
    if (typeof window === "undefined" || typeof window.sessionStorage?.setItem !== "function") return;
    window.sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    /* Ignore sessionStorage quota/privacy errors. */
  }
}

function removeSessionCache(key: string) {
  try {
    if (typeof window === "undefined" || typeof window.sessionStorage?.removeItem !== "function") return;
    window.sessionStorage.removeItem(key);
  } catch {
    /* Ignore sessionStorage removal errors. */
  }
}

const isFresh = (entry: CachedEntry<unknown> | null | undefined) => Boolean(entry && Date.now() - entry.fetchedAt < CACHE_TTL_MS);

type CmsBroadcastMessage =
  | { type: "page"; slug: string }
  | { type: "settings" }
  | { type: "gallery" };

let broadcastChannel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel(CMS_CHANNEL_NAME);
    broadcastChannel.onmessage = (event: MessageEvent<CmsBroadcastMessage>) => {
      const payload = event.data;
      if (!payload) return;
      if (payload.type === "page" && payload.slug) {
        pageCache.delete(payload.slug);
        removeSessionCache(`${PAGE_STORAGE_PREFIX}${payload.slug}`);
        void refreshPublishedPage(payload.slug).catch(() => undefined);
      } else if (payload.type === "settings") {
        settingsCache = null;
        removeSessionCache(SETTINGS_STORAGE_KEY);
        void refreshSiteSettings().catch(() => undefined);
      } else if (payload.type === "gallery") {
        galleryListeners.forEach((listener) => listener());
      }
    };
  }
  return broadcastChannel;
}

if (typeof window !== "undefined") {
  getChannel();
}

function broadcastCmsUpdate(message: CmsBroadcastMessage) {
  try {
    getChannel()?.postMessage(message);
  } catch {
    /* Cross-tab broadcast is best-effort. */
  }
}

function notifyPageListeners(slug: string, page: PublishedPage | null) {
  pageListeners.get(slug)?.forEach((listener) => listener(page));
}

export function invalidatePublishedPage(slug: string) {
  pageCache.delete(slug);
  pageInFlight.delete(slug);
  removeSessionCache(`${PAGE_STORAGE_PREFIX}${slug}`);
  broadcastCmsUpdate({ type: "page", slug });
}

const ROUTE_TO_SLUG: Record<string, string> = {
  "/": "home",
  "/about": "about",
  "/warehouse-facilities": "warehouse-facilities",
  "/infrastructure": "infrastructure",
  "/gallery": "gallery",
  "/contact": "contact",
};

export function prefetchPublishedRoute(pathname: string) {
  if (!firebaseConfigured || !db) return;
  const slug = ROUTE_TO_SLUG[pathname];
  if (!slug) return;
  const cached = getInitialPageEntry(slug);
  if (!isFresh(cached)) {
    void refreshPublishedPage(slug).catch(() => undefined);
  }
}

export function notifyPublishedGalleryUpdated() {
  broadcastCmsUpdate({ type: "gallery" });
}

export function subscribeGalleryInvalidation(onInvalidate: () => void) {
  galleryListeners.add(onInvalidate);
  return () => {
    galleryListeners.delete(onInvalidate);
  };
}

export async function refreshPublishedPage(slug: string): Promise<PublishedPage | null> {
  if (!firebaseConfigured || !db) return null;
  const pending = pageInFlight.get(slug);
  if (pending) return pending;

  const request = getPublishedPage(slug)
    .then((page) => {
      const entry: CachedEntry<PublishedPage | null> = { value: page, fetchedAt: Date.now() };
      pageCache.set(slug, entry);
      writeSessionCache(`${PAGE_STORAGE_PREFIX}${slug}`, entry);
      notifyPageListeners(slug, page);
      return page;
    })
    .finally(() => {
      pageInFlight.delete(slug);
    });

  pageInFlight.set(slug, request);
  return request;
}

function getInitialPageEntry(slug: string): CachedEntry<PublishedPage | null> | null {
  const mem = pageCache.get(slug);
  if (mem) return mem;
  const session = readSessionCache<PublishedPage | null>(`${PAGE_STORAGE_PREFIX}${slug}`);
  if (session) {
    pageCache.set(slug, session);
    return session;
  }
  return null;
}

export function usePublishedPage(slug: string) {
  const [state, setState] = useState<{ page: PublishedPage | null; loading: boolean; error: string }>(() => {
    if (!firebaseConfigured || !db) return { page: null, loading: false, error: "" };
    const cached = getInitialPageEntry(slug);
    return {
      page: cached ? cached.value : null,
      loading: !cached,
      error: "",
    };
  });

  useEffect(() => {
    let active = true;
    if (!firebaseConfigured || !db) {
      setState({ page: null, loading: false, error: "" });
      return () => { active = false; };
    }

    const listener = (nextPage: PublishedPage | null) => {
      if (active) setState({ page: nextPage, loading: false, error: "" });
    };
    let listenersForSlug = pageListeners.get(slug);
    if (!listenersForSlug) {
      listenersForSlug = new Set();
      pageListeners.set(slug, listenersForSlug);
    }
    listenersForSlug.add(listener);

    const cached = getInitialPageEntry(slug);
    if (cached) {
      setState({ page: cached.value, loading: false, error: "" });
    } else {
      setState((current) => ({ ...current, loading: true, error: "" }));
    }

    if (!isFresh(cached)) {
      refreshPublishedPage(slug).catch((reason) => {
        console.error(`Failed to load published page "${slug}":`, reason);
        if (active && !cached) {
          setState((current) => ({ ...current, loading: false, error: "Published content could not be loaded." }));
        }
      });
    }

    return () => {
      active = false;
      pageListeners.get(slug)?.delete(listener);
    };
  }, [slug]);

  return state;
}

function getInitialSettingsEntry(): CachedEntry<SiteSettings> | null {
  if (settingsCache) return settingsCache;
  const session = readSessionCache<SiteSettings>(SETTINGS_STORAGE_KEY);
  if (session) {
    const normalized: CachedEntry<SiteSettings> = { value: mergeSettings(session.value), fetchedAt: session.fetchedAt };
    settingsCache = normalized;
    return normalized;
  }
  return null;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(() => getInitialSettingsEntry()?.value ?? (siteDefaults as SiteSettings));

  useEffect(() => {
    if (!firebaseConfigured || !db) return;
    settingsListeners.add(setSettings);

    const cached = getInitialSettingsEntry();
    if (cached) {
      setSettings(cached.value);
    }
    if (!isFresh(cached)) {
      void refreshSiteSettings().catch(() => undefined);
    }

    return () => {
      settingsListeners.delete(setSettings);
    };
  }, []);

  return settings;
}

export async function refreshSiteSettings(): Promise<SiteSettings> {
  if (!firebaseConfigured || !db) return siteDefaults as SiteSettings;
  if (settingsInFlight) return settingsInFlight;

  settingsInFlight = getPublishedSettings()
    .then((value) => {
      const merged = mergeSettings(value);
      const entry: CachedEntry<SiteSettings> = { value: merged, fetchedAt: Date.now() };
      settingsCache = entry;
      writeSessionCache(SETTINGS_STORAGE_KEY, entry);
      settingsListeners.forEach((listener) => listener(merged));
      return merged;
    })
    .finally(() => {
      settingsInFlight = null;
    });

  return settingsInFlight;
}

export function invalidateSiteSettings() {
  settingsCache = null;
  settingsInFlight = null;
  removeSessionCache(SETTINGS_STORAGE_KEY);
  broadcastCmsUpdate({ type: "settings" });
}
