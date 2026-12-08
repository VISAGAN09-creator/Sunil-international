export interface CookieConsentPreferences {
  necessary: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
  version: 2;
}

export const COOKIE_CONSENT_STORAGE_KEY = "sunil_cookie_consent_v2";
const LEGACY_CONSENT_STORAGE_KEY = "sunil_cookie_consent_v1";
export const COOKIE_CONSENT_CHANGE_EVENT = "sunil:cookie-consent-change";
export const COOKIE_SETTINGS_OPEN_EVENT = "sunil:open-cookie-settings";

const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

function parseConsentJson(raw: string | null): CookieConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (
      parsed
      && parsed.version === 2
      && parsed.necessary === true
      && typeof parsed.analytics === "boolean"
      && typeof parsed.functional === "boolean"
      && typeof parsed.updatedAt === "string"
    ) {
      return parsed as CookieConsentPreferences;
    }
    return null;
  } catch {
    return null;
  }
}

function readConsentCookie(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${COOKIE_CONSENT_STORAGE_KEY}=`;
    const entries = document.cookie ? document.cookie.split(";") : [];
    for (const entry of entries) {
      const trimmed = entry.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
    return null;
  } catch {
    return null;
  }
}

function writeConsentCookie(serialized: string): boolean {
  if (typeof document === "undefined") return false;
  try {
    const secureFlag = typeof window !== "undefined" && window.location?.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_CONSENT_STORAGE_KEY}=${encodeURIComponent(serialized)}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
    return readConsentCookie() !== null;
  } catch {
    return false;
  }
}

function clearLegacyStorage(): void {
  if (typeof window === "undefined") return;
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.removeItem === "function") {
      storage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof document !== "undefined") {
    try {
      document.cookie = `${LEGACY_CONSENT_STORAGE_KEY}=; Path=/; Max-Age=0`;
    } catch {
      // Ignore cookie errors
    }
  }
}

function applyConsentAttribute(prefs: CookieConsentPreferences | null): void {
  if (typeof document === "undefined") return;
  if (!prefs) {
    delete document.documentElement.dataset.cookieConsent;
    return;
  }
  if (prefs.analytics && prefs.functional) {
    document.documentElement.dataset.cookieConsent = "all";
  } else if (prefs.analytics || prefs.functional) {
    document.documentElement.dataset.cookieConsent = "custom";
  } else {
    document.documentElement.dataset.cookieConsent = "essential";
  }
}

export function readCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === "undefined") return null;
  clearLegacyStorage();

  const cookieRaw = readConsentCookie();
  if (cookieRaw) {
    const validCookie = parseConsentJson(cookieRaw);
    if (validCookie) {
      applyConsentAttribute(validCookie);
      return validCookie;
    }
  }

  // Only fall back to localStorage if document.cookie cannot persist in this environment
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.getItem === "function") {
      const storageRaw = storage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      const validStored = parseConsentJson(storageRaw);
      if (validStored) {
        applyConsentAttribute(validStored);
        return validStored;
      }
    }
  } catch {
    // Ignore storage errors
  }

  applyConsentAttribute(null);
  return null;
}

export function saveCookieConsent(selection: {
  analytics: boolean;
  functional: boolean;
}): CookieConsentPreferences {
  const next: CookieConsentPreferences = {
    necessary: true,
    analytics: Boolean(selection.analytics),
    functional: Boolean(selection.functional),
    updatedAt: new Date().toISOString(),
    version: 2,
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(next);
    const cookieSaved = writeConsentCookie(serialized);
    try {
      const storage = window.localStorage;
      if (cookieSaved && storage && typeof storage.removeItem === "function") {
        storage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      } else if (!cookieSaved && storage && typeof storage.setItem === "function") {
        storage.setItem(COOKIE_CONSENT_STORAGE_KEY, serialized);
      }
    } catch {
      // Ignore storage quota / privacy mode errors so UI still dismisses cleanly
    }
    applyConsentAttribute(next);
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_CHANGE_EVENT, { detail: next }));
  }

  return next;
}

export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(COOKIE_SETTINGS_OPEN_EVENT));
}
