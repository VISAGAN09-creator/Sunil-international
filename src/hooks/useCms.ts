import { useEffect, useState } from "react";
import { firebaseConfigured } from "@/lib/firebase";
import { getPublishedPage, getPublishedSettings } from "@/lib/cms";
import siteDefaults from "@/lib/siteSettingsDefaults.json";

export function usePublishedPage(slug: string) {
  const [state, setState] = useState<{ page: any; loading: boolean; error: string }>({ page: null, loading: true, error: "" });
  useEffect(() => {
    let active = true;
    if (!firebaseConfigured) { setState({ page: null, loading: false, error: "" }); return () => { active = false; }; }
    getPublishedPage(slug).then((page) => { if (active) setState({ page, loading: false, error: "" }); })
      .catch(() => { if (active) setState({ page: null, loading: false, error: "Published content could not be loaded." }); });
    return () => { active = false; };
  }, [slug]);
  return state;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<any>(cachedSettings);
  useEffect(() => {
    if (!firebaseConfigured) return;
    settingsListeners.add(setSettings);
    if (!settingsRequest) settingsRequest = getPublishedSettings().then((value) => {
      cachedSettings = value;
      settingsListeners.forEach((listener) => listener(value));
      return value;
    }).catch(() => { settingsRequest = null; return cachedSettings; });
    return () => { settingsListeners.delete(setSettings); };
  }, []);
  return settings;
}

export async function refreshSiteSettings() {
  settingsRequest = getPublishedSettings().then((value) => {
    cachedSettings = value;
    settingsListeners.forEach((listener) => listener(value));
    return value;
  });
  return settingsRequest;
}

let cachedSettings: any = siteDefaults;
let settingsRequest: Promise<any> | null = null;
const settingsListeners = new Set<(settings: any) => void>();
