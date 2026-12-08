export interface CookieConsentPreferences {
  necessary: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
  version: 3;
}

export const COOKIE_CONSENT_STORAGE_KEY = "sunil_cookie_consent_v3";
const LEGACY_KEYS = ["sunil_cookie_consent_v1", "sunil_cookie_consent_v2"] as const;
export const COOKIE_CONSENT_CHANGE_EVENT = "sunil:cookie-consent-change";
export const COOKIE_SETTINGS_OPEN_EVENT = "sunil:open-cookie-settings";

let inMemoryFallback: CookieConsentPreferences | null = null;

function parseConsentJson(raw: string | null): CookieConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (
      parsed
      && parsed.version === 3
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

function clearLegacyConsent(): void {
  if (typeof window !== "undefined") {
    try {
      const storage = window.localStorage;
      if (storage && typeof storage.removeItem === "function") {
        for (const key of LEGACY_KEYS) {
          storage.removeItem(key);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
  if (typeof document !== "undefined") {
    for (const key of LEGACY_KEYS) {
      try {
        document.cookie = `${key}=; Path=/; Max-Age=0`;
      } catch {
        // Ignore cookie errors
      }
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
  clearLegacyConsent();

  try {
    const storage = window.sessionStorage;
    if (storage && typeof storage.getItem === "function") {
      const valid = parseConsentJson(storage.getItem(COOKIE_CONSENT_STORAGE_KEY));
      if (valid) {
        applyConsentAttribute(valid);
        return valid;
      }
      inMemoryFallback = null;
      applyConsentAttribute(null);
      return null;
    }
  } catch {
    // Fall back to in-memory session state when sessionStorage is blocked
  }

  applyConsentAttribute(inMemoryFallback);
  return inMemoryFallback;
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
    version: 3,
  };

  if (typeof window !== "undefined") {
    inMemoryFallback = next;
    try {
      const storage = window.sessionStorage;
      if (storage && typeof storage.setItem === "function") {
        storage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(next));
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
